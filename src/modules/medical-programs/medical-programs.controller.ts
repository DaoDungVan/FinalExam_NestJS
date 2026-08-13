import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AuditAction } from '../audit-logs/decorators/audit-action.decorator';
import { CreateMedicalProgramDto } from './dto/create-medical-program.dto';
import { ListMedicalProgramsQueryDto } from './dto/list-medical-programs-query.dto';
import { MedicalProgramsService } from './medical-programs.service';

@Controller('medical-programs')
export class MedicalProgramsController {
  constructor(
    private readonly medicalProgramsService: MedicalProgramsService,
  ) {}

  @Post()
  @Roles(UserRole.DOCTOR)
  @AuditAction('MEDICAL_PROGRAM_CREATED')
  create(
    @CurrentUser('id') doctorId: string,
    @Body() dto: CreateMedicalProgramDto,
  ) {
    return this.medicalProgramsService.create(doctorId, dto);
  }

  // Không gắn @Roles() -> RolesGuard cho qua cho MỌI role đã đăng nhập
  // (USER lẫn DOCTOR), đúng bảng "GET /medical-programs: Có" ở cả 2 cột.
  @Get()
  findAll(@Query() query: ListMedicalProgramsQueryDto) {
    return this.medicalProgramsService.findAll(query.search);
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.medicalProgramsService.findOneOrFail(id);
  }
}
