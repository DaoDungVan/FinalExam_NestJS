import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { CreateMedicalProgramDto } from './dto/create-medical-program.dto';
import { MedicalProgram } from './entities/medical-program.entity';

@Injectable()
export class MedicalProgramsService {
  constructor(
    @InjectRepository(MedicalProgram)
    private readonly medicalProgramsRepository: Repository<MedicalProgram>,
  ) {}

  async create(
    doctorId: string,
    dto: CreateMedicalProgramDto,
  ): Promise<MedicalProgram> {
    // doctorId lấy từ JWT (controller truyền vào), tuyệt đối không đọc từ dto/body
    // -> đúng yêu cầu "doctorId phải lấy từ authenticated user, không lấy từ request body".
    const medicalProgram = this.medicalProgramsRepository.create({
      doctorId,
      title: dto.title.trim(),
      description: dto.description.trim(),
      price: dto.price,
      durationMinutes: dto.durationMinutes,
      isActive: true,
    });

    return this.medicalProgramsRepository.save(medicalProgram);
  }

  async findAll(search?: string): Promise<MedicalProgram[]> {
    const builder = this.medicalProgramsRepository
      .createQueryBuilder('medicalProgram')
      .where('medicalProgram.isActive = :isActive', { isActive: true });

    if (search) {
      const keyword = `%${search.trim().toLowerCase()}%`;
      builder.andWhere(
        new Brackets((where) => {
          where
            .where('LOWER(medicalProgram.title) LIKE :keyword', { keyword })
            .orWhere('LOWER(medicalProgram.description) LIKE :keyword', {
              keyword,
            });
        }),
      );
    }

    return builder.orderBy('medicalProgram.createdAt', 'DESC').getMany();
  }

  async findOneOrFail(id: string): Promise<MedicalProgram> {
    const medicalProgram = await this.medicalProgramsRepository.findOne({
      where: { id },
    });

    if (!medicalProgram) {
      throw new NotFoundException('Không tìm thấy chương trình khám');
    }

    return medicalProgram;
  }

  // Dùng riêng khi đặt lịch (Appointment) — chương trình phải tồn tại VÀ đang
  // isActive=true mới cho đặt, khác với findOneOrFail() (xem chi tiết thì
  // chương trình không active vẫn trả về được theo spec GET /medical-programs/:id).
  async findActiveOrFail(id: string): Promise<MedicalProgram> {
    const medicalProgram = await this.findOneOrFail(id);

    if (!medicalProgram.isActive) {
      throw new NotFoundException('Chương trình khám không còn hoạt động');
    }

    return medicalProgram;
  }
}
