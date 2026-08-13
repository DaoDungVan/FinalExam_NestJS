import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AuditAction } from '../audit-logs/decorators/audit-action.decorator';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @Roles(UserRole.USER)
  @AuditAction('APPOINTMENT_CREATED')
  create(
    @CurrentUser('id') patientId: string,
    @Body() dto: CreateAppointmentDto,
  ) {
    return this.appointmentsService.create(patientId, dto);
  }

  // 'me' và 'doctor' PHẢI khai báo trước ':id' — nếu để ':id' lên trước, Nest
  // (thực chất là Express bên dưới) sẽ khớp "/appointments/me" vào route
  // ':id' với id='me' trước khi kịp thử route tĩnh '/me' (route tĩnh phải
  // đứng trước route động, giống nguyên tắc đã học ở doc 02 - Controllers).
  @Get('me')
  @Roles(UserRole.USER)
  findMine(@CurrentUser('id') patientId: string) {
    return this.appointmentsService.findAllForPatient(patientId);
  }

  @Get('doctor')
  @Roles(UserRole.DOCTOR)
  findForDoctor(@CurrentUser('id') doctorId: string) {
    return this.appointmentsService.findAllForDoctor(doctorId);
  }

  @Get(':id')
  @Roles(UserRole.USER)
  findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') patientId: string,
  ) {
    return this.appointmentsService.findOneForPatientOrFail(id, patientId);
  }

  @Patch(':id/cancel')
  @Roles(UserRole.USER)
  @AuditAction('APPOINTMENT_CANCELLED')
  cancel(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') patientId: string,
  ) {
    return this.appointmentsService.cancel(id, patientId);
  }

  @Patch(':id/status')
  @Roles(UserRole.DOCTOR)
  @AuditAction('APPOINTMENT_STATUS_CHANGED')
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') doctorId: string,
    @Body() dto: UpdateAppointmentStatusDto,
  ) {
    return this.appointmentsService.updateStatus(id, doctorId, dto.status);
  }
}
