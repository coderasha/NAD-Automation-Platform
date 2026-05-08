import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { JobsService } from './jobs.service';
import { QUEUES } from './queue.constants';

const redisUrl = new URL(process.env.REDIS_URL ?? 'redis://localhost:6379');

@Global()
@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: redisUrl.hostname,
        port: Number(redisUrl.port || 6379),
        username: redisUrl.username || undefined,
        password: redisUrl.password || undefined,
      },
    }),
    BullModule.registerQueue(
      { name: QUEUES.FILE_PROCESSING },
      { name: QUEUES.VALIDATION },
      { name: QUEUES.NAD_GENERATION },
      { name: QUEUES.NAD_UPLOAD },
      { name: QUEUES.RETRY_FAILURES },
    ),
  ],
  providers: [JobsService],
  exports: [BullModule, JobsService],
})
export class JobsModule {}
