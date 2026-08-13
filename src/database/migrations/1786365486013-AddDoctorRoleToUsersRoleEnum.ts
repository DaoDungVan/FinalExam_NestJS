import { MigrationInterface, QueryRunner } from 'typeorm';

// Entity `User.role` (TS) đã có UserRole.DOCTOR từ trước, nhưng migration gốc
// CreateNewUserTable chỉ tạo kiểu enum Postgres với 2 giá trị ('admin','user')
// -> nếu không có migration này, không thể INSERT user với role='doctor'
// (Postgres báo lỗi "invalid input value for enum users_role_enum: doctor").
export class AddDoctorRoleToUsersRoleEnum1786365486013
  implements MigrationInterface
{
  name = 'AddDoctorRoleToUsersRoleEnum1786365486013';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."users_role_enum" ADD VALUE IF NOT EXISTS 'doctor'`,
    );
  }

  public async down(): Promise<void> {
    // Postgres không hỗ trợ DROP VALUE cho enum type — muốn rollback thật sự
    // phải tạo lại type mới rồi migrate dữ liệu, ngoài phạm vi bài này nên
    // để down() rỗng (không thể revert giá trị enum đã thêm).
  }
}
