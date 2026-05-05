import { Injectable, UnauthorizedException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { authenticator } from 'otplib';
import * as qrcode from 'qrcode';
import { RegisterDto } from './dto/register.dto';
import { LoginDto, MfaVerifyDto } from './dto/login.dto';
import { RolesService } from '../roles/roles.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private rolesService: RolesService,
  ) { }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new BadRequestException('El email ya está registrado');
    }

    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(registerDto.password, salt);

    const user = await this.usersService.create({
      email: registerDto.email,
      passwordHash,
      fullName: registerDto.fullName,
      storeId: registerDto.storeId,
    });

    const { passwordHash: _, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);

    if (!user || !user.activo) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new ForbiddenException(`Cuenta bloqueada hasta ${user.lockedUntil.toISOString()}`);
    }

    const isMatch = await bcrypt.compare(loginDto.password, user.passwordHash);

    if (!isMatch) {
      const failedAttempts = user.failedAttempts + 1;
      const updateData: any = { failedAttempts };

      if (failedAttempts >= 5) {
        const lockTime = new Date();
        lockTime.setMinutes(lockTime.getMinutes() + 15); // Bloqueo de 15 minutos
        updateData.lockedUntil = lockTime;
      }

      await this.usersService.update(user.id, updateData);
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Reset failed attempts on successful login
    await this.usersService.update(user.id, { failedAttempts: 0, lockedUntil: null });

    const roles = await this.rolesService.getUserRoles(user.id);

    if (user.mfaEnabled) {
      // Return a temporary token indicating MFA is required
      const payload = { sub: user.id, email: user.email, roles, mfaRequired: true };
      return {
        mfaRequired: true,
        userId: user.id,
        message: 'Por favor, ingrese el código MFA',
        tempToken: this.jwtService.sign(payload, { expiresIn: '5m' }),
      };
    }

    const payload = { sub: user.id, email: user.email, roles };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roles,
      },
    };
  }

  async generateMfaSecret(userId: number) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new BadRequestException('Usuario no encontrado');

    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(user.email, 'TechStore', secret);

    await this.usersService.update(user.id, { mfaSecret: secret });

    return {
      secret,
      qrCodeUrl: await qrcode.toDataURL(otpauthUrl),
    };
  }

  async verifyMfa(mfaVerifyDto: MfaVerifyDto) {
    const user = await this.usersService.findById(parseInt(mfaVerifyDto.userId, 10));
    if (!user || !user.mfaSecret) {
      throw new UnauthorizedException('MFA no configurado para este usuario');
    }

    // Configurar una ventana de tiempo más amplia por si los relojes están desincronizados
    authenticator.options = { window: 2 }; // Permite 2 tokens pasados y futuros (1 minuto)

    const isCodeValid = authenticator.verify({
      token: mfaVerifyDto.token,
      secret: user.mfaSecret,
    });

    if (!isCodeValid) {
      throw new UnauthorizedException('Código MFA inválido');
    }

    // Si es la primera vez que se verifica (configuración), habilitarlo
    if (!user.mfaEnabled) {
      await this.usersService.update(user.id, { mfaEnabled: true });
    }

    const roles = await this.rolesService.getUserRoles(user.id);
    const payload = { sub: user.id, email: user.email, roles };
    
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
