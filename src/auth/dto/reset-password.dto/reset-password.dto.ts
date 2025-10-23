import { IsNotEmpty, MinLength } from 'class-validator';

export class ResetPasswordDTO {
  @IsNotEmpty()
  token: string;

  @IsNotEmpty()
  @MinLength(6, { message: 'A senha de conter no mínimo 6 caracteres' })
  password: string;
}
