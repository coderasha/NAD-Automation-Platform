import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { QUEUES } from '../jobs/queue.constants';
import { NadUploaderService } from './nad-uploader.service';

@Processor(QUEUES.NAD_UPLOAD)
export class NadUploadProcessor extends WorkerHost {
  constructor(private readonly nadUploaderService: NadUploaderService) {
    super();
  }

  async process(job: Job<{ uploadJobId: string; mode?: 'API' | 'PORTAL_AUTOMATION' }>) {
    return this.nadUploaderService.uploadGeneratedForJob(job.data.uploadJobId, job.data.mode);
  }
}
