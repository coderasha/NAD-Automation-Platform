import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { PrismaService } from '../common/prisma/prisma.service';
import { QUEUES } from './queue.constants';

@Injectable()
export class JobsService {
  constructor(
    @InjectQueue(QUEUES.FILE_PROCESSING) private readonly fileProcessingQueue: Queue,
    @InjectQueue(QUEUES.VALIDATION) private readonly validationQueue: Queue,
    @InjectQueue(QUEUES.NAD_GENERATION) private readonly nadGenerationQueue: Queue,
    @InjectQueue(QUEUES.NAD_UPLOAD) private readonly nadUploadQueue: Queue,
    @InjectQueue(QUEUES.RETRY_FAILURES) private readonly retryFailuresQueue: Queue,
    private readonly prisma: PrismaService,
  ) {}

  async enqueueFileProcessing(uploadJobId: string) {
    await this.prisma.jobQueue.create({
      data: { uploadJobId, queueType: 'FILE_PROCESSING', status: 'QUEUED', payload: { uploadJobId } },
    });
    return this.fileProcessingQueue.add('process-upload', { uploadJobId }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });
  }

  async enqueueValidation(uploadJobId: string) {
    await this.prisma.jobQueue.create({
      data: { uploadJobId, queueType: 'VALIDATION', status: 'QUEUED', payload: { uploadJobId } },
    });
    return this.validationQueue.add('validate-upload', { uploadJobId }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });
  }

  async enqueueNadGeneration(uploadJobId: string) {
    await this.prisma.jobQueue.create({
      data: { uploadJobId, queueType: 'NAD_GENERATION', status: 'QUEUED', payload: { uploadJobId } },
    });
    return this.nadGenerationQueue.add('generate-nad', { uploadJobId }, { attempts: 2 });
  }

  async enqueueNadUpload(uploadJobId: string, mode?: 'API' | 'PORTAL_AUTOMATION') {
    await this.prisma.jobQueue.create({
      data: { uploadJobId, queueType: 'NAD_UPLOAD', status: 'QUEUED', payload: { uploadJobId, mode } },
    });
    return this.nadUploadQueue.add('upload-to-nad', { uploadJobId, mode }, { attempts: 2 });
  }

  async enqueueRetryFailure(uploadJobId: string, reason: string) {
    return this.retryFailuresQueue.add('retry-failure', { uploadJobId, reason }, { attempts: 5 });
  }
}
