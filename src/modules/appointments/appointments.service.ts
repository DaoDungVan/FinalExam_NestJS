import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppointmentStatus } from '../../common/enums/appointment-status.enum';
import { MedicalProgramsService } from '../medical-programs/medical-programs.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { Appointment } from './entities/appointment.entity';

@Injectable()
export class AppointmentsService {
  // CANCELLED và COMPLETED đều là trạng thái kết thúc (terminal state) — 1
  // khi appointment đã vào 1 trong 2 trạng thái này thì không còn thao tác
  // chuyển trạng thái nào khác được phép nữa (không hủy tiếp, không confirm/
  // complete lại). Gom chung 1 chỗ để cancel() và updateStatus() dùng lại,
  // tránh mỗi hàm tự chặn 1 kiểu rồi bỏ sót trường hợp còn lại.
  private readonly terminalStatuses = new Set<AppointmentStatus>([
    AppointmentStatus.COMPLETED,
    AppointmentStatus.CANCELLED,
  ]);

  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentsRepository: Repository<Appointment>,
    private readonly medicalProgramsService: MedicalProgramsService,
  ) {}

  // Dùng cho POST /appointments — USER đặt lịch khám mới. Kiểm tra chương
  // trình khám hợp lệ + ngày giờ không ở quá khứ, rồi tạo appointment với
  // status mặc định PENDING.
  async create(
    patientId: string,
    dto: CreateAppointmentDto,
  ): Promise<Appointment> {
    // Ném NotFoundException nếu chương trình không tồn tại HOẶC isActive=false
    // -> đúng yêu cầu "phải kiểm tra MedicalProgram tồn tại và đang isActive=true".
    await this.medicalProgramsService.findActiveOrFail(dto.medicalProgramId);

    const appointmentDate = new Date(dto.appointmentDate);
    if (appointmentDate.getTime() < Date.now()) {
      throw new BadRequestException(
        'appointmentDate không được tạo trong quá khứ',
      );
    }

    // patientId lấy từ JWT (controller truyền vào) chứ không lấy từ dto,
    // đúng yêu cầu "patientId phải lấy từ authenticated user".
    const appointment = this.appointmentsRepository.create({
      patientId,
      medicalProgramId: dto.medicalProgramId,
      appointmentDate,
      status: AppointmentStatus.PENDING,
    });

    return this.appointmentsRepository.save(appointment);
  }

  // Dùng cho GET /appointments/me — trả về TẤT CẢ lịch khám của đúng patient
  // đang đăng nhập (không patientId nào khác lọt vào được vì where cứng
  // patientId theo JWT).
  findAllForPatient(patientId: string): Promise<Appointment[]> {
    return this.appointmentsRepository.find({
      where: { patientId },
      order: { createdAt: 'DESC' },
    });
  }

  // Dùng cho GET /appointments/:id (và được cancel() gọi lại) — tìm 1 lịch
  // khám cụ thể nhưng CHỈ khi nó thuộc về đúng patient đang gọi, không phải
  // của người khác.
  async findOneForPatientOrFail(
    id: string,
    patientId: string,
  ): Promise<Appointment> {
    // Lọc luôn patientId trong where thay vì tìm theo id rồi so sánh sau —
    // vừa gọn vừa tránh lộ thông tin (lịch của người khác trả về 404 giống
    // hệt lịch không tồn tại, không phân biệt được để dò id người khác).
    const appointment = await this.appointmentsRepository.findOne({
      where: { id, patientId },
    });

    if (!appointment) {
      throw new NotFoundException('Không tìm thấy lịch khám');
    }

    return appointment;
  }

  // Dùng cho PATCH /appointments/:id/cancel — USER tự hủy lịch khám của
  // chính mình. Chặn nếu lịch đã ở trạng thái kết thúc (đã COMPLETED hoặc
  // đã CANCELLED từ trước), còn lại (PENDING/CONFIRMED) đều hủy được.
  async cancel(id: string, patientId: string): Promise<Appointment> {
    const appointment = await this.findOneForPatientOrFail(id, patientId);

    if (this.terminalStatuses.has(appointment.status)) {
      throw new BadRequestException(
        appointment.status === AppointmentStatus.COMPLETED
          ? 'Không thể hủy lịch khám đã hoàn thành'
          : 'Lịch khám đã được hủy trước đó',
      );
    }

    appointment.status = AppointmentStatus.CANCELLED;
    return this.appointmentsRepository.save(appointment);
  }

  // Dùng cho GET /appointments/doctor — trả về lịch khám thuộc các chương
  // trình do ĐÚNG bác sĩ này tạo (join sang medical_programs để lọc theo
  // doctorId, không phải join appointments trực tiếp với users).
  findAllForDoctor(doctorId: string): Promise<Appointment[]> {
    return this.appointmentsRepository
      .createQueryBuilder('appointment')
      .innerJoin('appointment.medicalProgram', 'medicalProgram')
      .where('medicalProgram.doctorId = :doctorId', { doctorId })
      .orderBy('appointment.createdAt', 'DESC')
      .getMany();
  }

  // Dùng cho PATCH /appointments/:id/status — DOCTOR cập nhật trạng thái
  // (CONFIRMED/COMPLETED) cho 1 lịch khám, NHƯNG chỉ khi lịch đó thuộc chương
  // trình do đúng bác sĩ này tạo, và lịch chưa ở trạng thái kết thúc.
  async updateStatus(
    id: string,
    doctorId: string,
    status: AppointmentStatus,
  ): Promise<Appointment> {
    // innerJoinAndSelect để có sẵn appointment.medicalProgram.doctorId trong
    // cùng 1 query, tránh phải query thêm lần nữa để check ownership.
    const appointment = await this.appointmentsRepository
      .createQueryBuilder('appointment')
      .innerJoinAndSelect('appointment.medicalProgram', 'medicalProgram')
      .where('appointment.id = :id', { id })
      .getOne();

    if (!appointment) {
      throw new NotFoundException('Không tìm thấy lịch khám');
    }

    // Đây chính là rule "DOCTOR chỉ được cập nhật appointment thuộc chương
    // trình do mình tạo" -> bác sĩ khác gọi vào sẽ nhận 403 (test case 11).
    if (appointment.medicalProgram.doctorId !== doctorId) {
      throw new ForbiddenException(
        'Bạn không có quyền cập nhật lịch khám của chương trình này',
      );
    }

    // CANCELLED (bệnh nhân tự hủy) hoặc COMPLETED (đã hoàn thành trước đó)
    // đều là trạng thái kết thúc -> bác sĩ không được cập nhật tiếp.
    if (this.terminalStatuses.has(appointment.status)) {
      throw new BadRequestException(
        appointment.status === AppointmentStatus.CANCELLED
          ? 'Lịch khám đã bị hủy, không thể cập nhật trạng thái'
          : 'Lịch khám đã hoàn thành, không thể cập nhật trạng thái nữa',
      );
    }

    // "Hoàn thành" nghĩa là buổi khám đã thật sự diễn ra -> không cho đánh
    // dấu COMPLETED khi appointmentDate còn ở tương lai (chưa tới ngày khám).
    // CONFIRMED thì không cần chặn vì xác nhận trước ngày khám là bình thường.
    if (
      status === AppointmentStatus.COMPLETED &&
      appointment.appointmentDate.getTime() > Date.now()
    ) {
      throw new BadRequestException(
        'Chưa tới ngày khám, không thể đánh dấu hoàn thành',
      );
    }

    appointment.status = status;
    return this.appointmentsRepository.save(appointment);
  }
}
