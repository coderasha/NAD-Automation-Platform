import { Module } from '@nestjs/common';
import { JobsModule } from '../jobs/jobs.module';
import { StorageModule } from '../storage/storage.module';
import { ValidationsService } from './validations.service';
import { ValidationProcessor } from './validation.processor';

@Module({
  imports: [JobsModule, StorageModule],
  providers: [ValidationsService, ValidationProcessor],
  exports: [ValidationsService],
})
export class ValidationsModule {}
