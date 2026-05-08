import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';
import { AuthenticatedUser } from '../common/types/authenticated-request.type';
import { CreateCollegeDto } from './dto/create-college.dto';
import { CollegesService } from './colleges.service';

@ApiTags('colleges')
@ApiBearerAuth()
@Controller('colleges')
export class CollegesController {
  constructor(private readonly collegesService: CollegesService) {}

  @Get()
  list(@CurrentUser() currentUser: AuthenticatedUser) {
    return this.collegesService.list(currentUser);
  }

  @Post()
  @Permissions('colleges.manage')
  create(@Body() dto: CreateCollegeDto) {
    return this.collegesService.create(dto);
  }
}
