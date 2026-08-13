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
import { User } from '../../user/entities/user.entity';

@Entity({ name: 'medical_programs' })
@Index('idx_medical_programs_doctor_id', ['doctorId'])
export class MedicalProgram {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ name: 'doctor_id', type: 'uuid' })
  declare doctorId: string;

  // Chỉ khai báo quan hệ 1 chiều (MedicalProgram -> User), User không cần biết
  // về các chương trình khám của mình vì spec chỉ yêu cầu FK doctor_id -> users.id.
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'doctor_id' })
  declare doctor: User;

  @Column({ type: 'varchar', length: 255 })
  declare title: string;

  @Column({ type: 'text' })
  declare description: string;

  // Dùng 'double precision' thay vì 'numeric'/'decimal': driver pg trả numeric
  // về dạng string (tránh mất độ chính xác số lớn), còn double precision trả
  // thẳng về JS number, khớp với kiểu `price: number` mà spec yêu cầu.
  @Column({ type: 'double precision' })
  declare price: number;

  @Column({ name: 'duration_minutes', type: 'int' })
  declare durationMinutes: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  declare isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  declare createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  declare updatedAt: Date;
}
