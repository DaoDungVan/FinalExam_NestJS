import { IsIn } from 'class-validator';
import { AppointmentStatus } from '../../../common/enums/appointment-status.enum';

// Spec chỉ yêu cầu bác sĩ "hỗ trợ ít nhất CONFIRMED và COMPLETED" qua endpoint
// này -> giới hạn giá trị hợp lệ bằng @IsIn thay vì @IsEnum(AppointmentStatus)
// để không cho set PENDING/CANCELLED lẫn lộn qua route dành cho status-update.
export class UpdateAppointmentStatusDto {
  @IsIn([AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED])
  status!: AppointmentStatus;
}
