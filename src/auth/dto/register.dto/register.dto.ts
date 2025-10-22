import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Email inválido!' })
  email: string;

  @IsNotEmpty()
  @MinLength(6, { message: 'A senha deve conter no mínimo 6 caracteres!' })
  password: string;

  @IsNotEmpty()
  name: string;
}
