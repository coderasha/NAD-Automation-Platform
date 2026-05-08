import { Injectable, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { Prisma } from '@prisma/client';
import { firstValueFrom } from 'rxjs';
import { chromium } from 'playwright';
import { PrismaService } from '../common/prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class NadUploaderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly httpService: HttpService,
    private readonly storage: StorageService,
  ) {}

  async uploadGeneratedForJob(uploadJobId: string, mode?: 'API' | 'PORTAL_AUTOMATION') {
    const generated = await this.prisma.generatedFile.findFirst({
      where: { uploadJobId },
      orderBy: { createdAt: 'desc' },
    });
    if (!generated) {
      throw new NotFoundException('Generated file not found');
    }

    const selectedMode = mode ?? (process.env.NAD_API_BASE_URL ? 'API' : 'PORTAL_AUTOMATION');
    const buffer = await this.storage.downloadBuffer(process.env.MINIO_BUCKET_GENERATED ?? 'nad-generated', generated.storageKey);

    let responsePayload: Prisma.InputJsonValue = {};
    let screenshotKey: string | undefined;
    let status: 'SUCCESS' | 'FAILED' = 'SUCCESS';

    try {
      if (selectedMode === 'API') {
        const response = await firstValueFrom(
          this.httpService.post(
            `${process.env.NAD_API_BASE_URL}/upload`,
            { fileName: generated.fileName, content: buffer.toString('base64') },
            {
              auth: {
                username: process.env.NAD_API_CLIENT_ID ?? '',
                password: process.env.NAD_API_CLIENT_SECRET ?? '',
              },
            },
          ),
        );
        responsePayload = response.data as Prisma.InputJsonValue;
      } else {
        const browser = await chromium.launch({ headless: process.env.PLAYWRIGHT_HEADLESS !== 'false' });
        const page = await browser.newPage();
        try {
          await page.goto(process.env.NAD_PORTAL_URL ?? '', { waitUntil: 'domcontentloaded' });
          await page.getByLabel(/username|email/i).fill(process.env.NAD_PORTAL_USERNAME ?? '');
          await page.getByLabel(/password/i).fill(process.env.NAD_PORTAL_PASSWORD ?? '');
          await page.getByRole('button', { name: /login|sign in/i }).click();
          await page.setInputFiles('input[type="file"]', { name: generated.fileName, mimeType: 'text/csv', buffer });
          await page.getByRole('button', { name: /upload|submit/i }).click();
          responsePayload = { status: 'submitted', mode: 'PORTAL_AUTOMATION' };
        } catch (error) {
          status = 'FAILED';
          const screenshotBuffer = await page.screenshot();
          screenshotKey = `screenshots/${uploadJobId}-${Date.now()}.png`;
          await this.storage.uploadBuffer(process.env.MINIO_BUCKET_SCREENSHOTS ?? 'nad-screenshots', screenshotKey, screenshotBuffer, 'image/png');
          responsePayload = { status: 'failed', error: error instanceof Error ? error.message : 'Unknown Playwright error' };
        } finally {
          await browser.close();
        }
      }
    } catch (error) {
      status = 'FAILED';
      responsePayload = { status: 'failed', error: error instanceof Error ? error.message : 'Unknown upload error' };
    }

    const record = await this.prisma.nadUpload.create({
      data: {
        uploadJobId,
        generatedFileId: generated.id,
        mode: selectedMode,
        status,
        responsePayload,
        screenshotKey,
        attemptedAt: new Date(),
        completedAt: new Date(),
      },
    });

    await this.prisma.uploadJob.update({
      where: { id: uploadJobId },
      data: { status: status === 'SUCCESS' ? 'COMPLETED' : 'FAILED', completedAt: new Date() },
    });

    return record;
  }
}
