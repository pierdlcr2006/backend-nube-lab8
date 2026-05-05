import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'El formato del email no es válido' })
  @IsNotEmpty({ message: 'El email es requerido' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'La contraseña es requerida' })
  password: string;
}

export class MfaVerifyDto {
  @IsString()
  @IsNotEmpty({ message: 'El token MFA es requerido' })
  token: string;

  @IsString()
  @IsNotEmpty({ message: 'El userId es requerido' })
  userId: string;
}
