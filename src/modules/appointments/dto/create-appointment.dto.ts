import { IsISO8601, IsUUID } from 'class-validator';

// Chỉ 2 field theo đúng spec — nhờ ValidationPipe global có whitelist:true +
// forbidNonWhitelisted:true (main.ts) nên nếu client cố gửi thêm patientId,
// doctorId, price, status... request sẽ bị 400 reject ngay ở tầng pipe,
// không cần code thêm gì để "chặn" các field đó.
export class CreateAppointmentDto {
  @IsUUID()
  medicalProgramId!: string;

  @IsISO8601()
  appointmentDate!: string;
}
