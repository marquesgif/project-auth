import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreatePermissionDTO {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  description: string;
}
