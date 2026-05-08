import { Module } from '@nestjs/common';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { JobsModule } from '../jobs/jobs.module';
import { MappingsModule } from '../mappings/mappings.module';
import { NadGeneratorModule } from '../nad-generator/nad-generator.module';
import { NadUploaderModule } from '../nad-uploader/nad-uploader.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { StorageModule } from '../storage/storage.module';
import { FileProcessingProcessor } from './file-processing.processor';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';

@Module({
  imports: [StorageModule, JobsModule, MappingsModule, AuditLogsModule, NotificationsModule, NadGeneratorModule, NadUploaderModule],
  controllers: [UploadsController],
  providers: [UploadsService, FileProcessingProcessor],
  exports: [UploadsService],
})
export class UploadsModule {}
