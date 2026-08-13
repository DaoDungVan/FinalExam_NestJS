import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicalProgramsModule } from '../medical-programs/medical-programs.module';
import { AppointmentsController } from './appointments.controller';
import { AppointmentsService } from './appointments.service';
import { Appointment } from './entities/appointment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Appointment]),
    // Cần MedicalProgramsService để check chương trình tồn tại/isActive khi
    // tạo appointment, và để tra doctorId khi lọc/ownership-check.
    MedicalProgramsModule,
  ],
  controllers: [AppointmentsController],
  providers: [AppointmentsService],
})
export class AppointmentsModule {}
