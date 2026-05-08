import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { QUEUES } from '../jobs/queue.constants';
import { ValidationsService } from './validations.service';

@Processor(QUEUES.VALIDATION)
export class ValidationProcessor extends WorkerHost {
  constructor(private readonly validationsService: ValidationsService) {
    super();
  }

  async process(job: Job<{ uploadJobId: string }>) {
    return this.validationsService.runForJob(job.data.uploadJobId);
  }
}
