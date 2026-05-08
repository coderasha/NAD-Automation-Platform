import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module';
import { NadGeneratorService } from './nad-generator.service';
import { NadGenerationProcessor } from './nad-generation.processor';

@Module({
  imports: [StorageModule],
  providers: [NadGeneratorService, NadGenerationProcessor],
  exports: [NadGeneratorService],
})
export class NadGeneratorModule {}
