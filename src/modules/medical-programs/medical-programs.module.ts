import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicalProgram } from './entities/medical-program.entity';
import { MedicalProgramsController } from './medical-programs.controller';
import { MedicalProgramsService } from './medical-programs.service';

@Module({
  imports: [TypeOrmModule.forFeature([MedicalProgram])],
  controllers: [MedicalProgramsController],
  providers: [MedicalProgramsService],
  // export để AppointmentsModule dùng lại (kiểm tra program tồn tại/isActive
  // trước khi cho đặt lịch) mà không phải import lại TypeOrmModule.forFeature.
  exports: [MedicalProgramsService],
})
export class MedicalProgramsModule {}
