import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsPositive, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateMedicalProgramDto {
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title!: string;

  @IsString()
  @MinLength(1)
  description!: string;

  // price/durationMinutes đến từ JSON body dưới dạng number thật (không phải
  // query string) nên @Type(() => Number) chủ yếu để phòng trường hợp client
  // gửi dạng chuỗi "500000" — ép kiểu trước khi @IsNumber()/@IsPositive() chạy.
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  price!: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  durationMinutes!: number;
}
