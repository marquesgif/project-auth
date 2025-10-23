import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateRoleDTO {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  description: string;
}
