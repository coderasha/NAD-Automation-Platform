import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { QUEUES } from '../jobs/queue.constants';
import { NadGeneratorService } from './nad-generator.service';

@Processor(QUEUES.NAD_GENERATION)
export class NadGenerationProcessor extends WorkerHost {
  constructor(private readonly nadGeneratorService: NadGeneratorService) {
    super();
  }

  async process(job: Job<{ uploadJobId: string }>) {
    return this.nadGeneratorService.generateForJob(job.data.uploadJobId);
  }
}
