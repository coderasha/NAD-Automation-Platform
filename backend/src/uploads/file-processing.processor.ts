import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { QUEUES } from '../jobs/queue.constants';
import { UploadsService } from './uploads.service';

@Processor(QUEUES.FILE_PROCESSING)
export class FileProcessingProcessor extends WorkerHost {
  constructor(private readonly uploadsService: UploadsService) {
    super();
  }

  async process(job: Job<{ uploadJobId: string }>) {
    return this.uploadsService.processUploadJob(job.data.uploadJobId);
  }
}
