import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { StorageModule } from '../storage/storage.module';
import { NadUploaderService } from './nad-uploader.service';
import { NadUploadProcessor } from './nad-upload.processor';

@Module({
  imports: [HttpModule, StorageModule],
  providers: [NadUploaderService, NadUploadProcessor],
  exports: [NadUploaderService],
})
export class NadUploaderModule {}
