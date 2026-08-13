import { IsOptional, IsString } from 'class-validator';

export class ListMedicalProgramsQueryDto {
  @IsOptional()
  @IsString()
  search?: string;
}
