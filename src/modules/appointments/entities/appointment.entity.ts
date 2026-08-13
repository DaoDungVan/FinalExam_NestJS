import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AppointmentStatus } from '../../../common/enums/appointment-status.enum';
import { MedicalProgram } from '../../medical-programs/entities/medical-program.entity';
import { User } from '../../user/entities/user.entity';

@Entity({ name: 'appointments' })
@Index('idx_appointments_patient_id', ['patientId'])
@Index('idx_appointments_medical_program_id', ['medicalProgramId'])
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ name: 'patient_id', type: 'uuid' })
  declare patientId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  declare patient: User;

  @Column({ name: 'medical_program_id', type: 'uuid' })
  declare medicalProgramId: string;

  // Dùng để join sang MedicalProgram khi cần lọc "appointment thuộc chương
  // trình do đúng bác sĩ này tạo" (GET /appointments/doctor, PATCH .../status)
  // mà không phải query 2 lần thủ công.
  @ManyToOne(() => MedicalProgram, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'medical_program_id' })
  declare medicalProgram: MedicalProgram;

  @Column({ name: 'appointment_date', type: 'timestamptz' })
  declare appointmentDate: Date;

  @Column({
    type: 'enum',
    enum: AppointmentStatus,
    default: AppointmentStatus.PENDING,
  })
  declare status: AppointmentStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  declare createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  declare updatedAt: Date;
}
