import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuthenticatedUser } from '../common/types/authenticated-request.type';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async login(dto: LoginDto, ipAddress?: string) {
    const user = await this.usersService.findByEmail(dto.email);

    if (!user || !(await argon2.verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = await this.buildPayload(user.id);
    const tokens = await this.signTokens(payload);
    await this.usersService.updateRefreshToken(user.id, tokens.refreshToken);
    await this.auditLogsService.record({
      userId: user.id,
      collegeId: user.collegeId ?? undefined,
      action: 'LOGIN',
      ipAddress,
      entityType: 'User',
      entityId: user.id,
      metadata: { email: user.email },
    });

    return { ...tokens, user: payload };
  }

  async refresh(refreshToken: string) {
    const decoded = await this.jwtService.verifyAsync<{ sub: string }>(refreshToken, {
      secret: process.env.JWT_REFRESH_SECRET ?? 'change-me-refresh',
    });

    const user = await this.usersService.findById(decoded.sub);
    if (!user?.refreshToken) {
      throw new ForbiddenException('Refresh token not found');
    }

    const isValid = await argon2.verify(user.refreshToken, refreshToken);
    if (!isValid) {
      throw new ForbiddenException('Refresh token invalid');
    }

    const payload = await this.buildPayload(user.id);
    const tokens = await this.signTokens(payload);
    await this.usersService.updateRefreshToken(user.id, tokens.refreshToken);
    return { ...tokens, user: payload };
  }

  async logout(userId: string) {
    await this.usersService.clearRefreshToken(userId);
    return { success: true };
  }

  private async buildPayload(userId: string): Promise<AuthenticatedUser> {
    const user = await this.usersService.findByIdWithRole(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      sub: user.id,
      email: user.email,
      role: user.role.name,
      collegeId: user.collegeId ?? undefined,
      permissions: user.role.permissions.map((entry) => entry.permission.key),
    };
  }

  private async signTokens(payload: AuthenticatedUser) {
    const accessTtl = process.env.JWT_ACCESS_TTL ?? '15m';
    const refreshTtl = process.env.JWT_REFRESH_TTL ?? '7d';

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_ACCESS_SECRET ?? 'change-me-access',
        expiresIn: accessTtl as never,
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET ?? 'change-me-refresh',
        expiresIn: refreshTtl as never,
      }),
    ]);

    return { accessToken, refreshToken };
  }
}
