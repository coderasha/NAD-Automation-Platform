import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UploadQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mode?: 'API' | 'PORTAL_AUTOMATION';
}
