import { MigrationInterface, QueryRunner } from 'typeorm';

// Viết tay theo đúng style 2 migration trước đó (CreateNewUserTable /
// CreateNewAuthSessionTable), chỉ khác 1 chỗ: constraint đặt tên rõ nghĩa
// (PK_medical_programs, FK_medical_programs_doctor_id...) thay vì tên hash
// tự sinh của TypeORM CLI, vì migration này được viết thủ công (không chạy
// `migration:generate` với DB thật để lấy hash).
export class CreateMedicalProgramsTable1786365486014
  implements MigrationInterface
{
  name = 'CreateMedicalProgramsTable1786365486014';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "medical_programs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "doctor_id" uuid NOT NULL, "title" character varying(255) NOT NULL, "description" text NOT NULL, "price" double precision NOT NULL, "duration_minutes" integer NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_medical_programs" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_medical_programs_doctor_id" ON "medical_programs" ("doctor_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_programs" ADD CONSTRAINT "FK_medical_programs_doctor_id" FOREIGN KEY ("doctor_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "medical_programs" DROP CONSTRAINT "FK_medical_programs_doctor_id"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_medical_programs_doctor_id"`);
    await queryRunner.query(`DROP TABLE "medical_programs"`);
  }
}
