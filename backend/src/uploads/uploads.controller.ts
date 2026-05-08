import { Controller, Get, HttpCode, Param, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';
import { AuthenticatedUser } from '../common/types/authenticated-request.type';
import { JobsService } from '../jobs/jobs.service';
import { UploadQueryDto } from './dto/upload-query.dto';
import { UploadsService } from './uploads.service';

@ApiTags('uploads')
@ApiBearerAuth()
@Controller()
export class UploadsController {
  constructor(
    private readonly uploadsService: UploadsService,
    private readonly jobsService: JobsService,
  ) {}

  @Post('upload')
  @Permissions('uploads.manage')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  upload(@UploadedFile() file: Express.Multer.File, @CurrentUser() currentUser: AuthenticatedUser) {
    return this.uploadsService.createUpload(file, currentUser);
  }

  @Get('jobs')
  listJobs(@CurrentUser() currentUser: AuthenticatedUser) {
    return this.uploadsService.listJobs(currentUser);
  }

  @Get('jobs/:id')
  getJob(@Param('id') id: string, @CurrentUser() currentUser: AuthenticatedUser) {
    return this.uploadsService.getJob(id, currentUser);
  }

  @Get('jobs/:id/errors')
  getErrors(@Param('id') id: string, @CurrentUser() currentUser: AuthenticatedUser) {
    return this.uploadsService.getErrors(id, currentUser);
  }

  @Post('jobs/:id/generate')
  @Permissions('uploads.manage')
  @HttpCode(202)
  async generate(@Param('id') id: string) {
    await this.jobsService.enqueueNadGeneration(id);
    return { status: 'queued', queue: 'nad-generation', uploadJobId: id };
  }

  @Post('jobs/:id/upload')
  @Permissions('uploads.manage')
  @HttpCode(202)
  async uploadToNad(@Param('id') id: string, @Query() query: UploadQueryDto) {
    await this.jobsService.enqueueNadUpload(id, query.mode);
    return { status: 'queued', queue: 'nad-upload', uploadJobId: id, mode: query.mode ?? null };
  }
}
