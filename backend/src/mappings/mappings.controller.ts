import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';
import { AuthenticatedUser } from '../common/types/authenticated-request.type';
import { CreateTemplateDto } from './dto/create-template.dto';
import { MappingsService } from './mappings.service';

@ApiTags('templates')
@ApiBearerAuth()
@Controller('templates')
export class MappingsController {
  constructor(private readonly mappingsService: MappingsService) {}

  @Get()
  @Permissions('uploads.manage')
  list(@CurrentUser() currentUser: AuthenticatedUser) {
    return this.mappingsService.listTemplates(currentUser);
  }

  @Post()
  @Permissions('uploads.manage')
  create(@Body() dto: CreateTemplateDto, @CurrentUser() currentUser: AuthenticatedUser) {
    return this.mappingsService.createTemplate(dto, currentUser);
  }
}
