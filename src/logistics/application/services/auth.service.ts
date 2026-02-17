import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import axios from 'axios';
import type { IEncryptionService } from '../../../shared/domain/ports/encryption.service';
import type { ITokenService } from '../../../shared/domain/ports/token.service';

@Injectable()
export class AuthService {
  constructor(
    @Inject('IEncryptionService') private encryption: IEncryptionService,
    @Inject('ITokenService') private tokenService: ITokenService,
  ) {}

  async loginWithEmail(email: string, pass: string) {
    const user = { id: '1', email, passwordHash: '...' };
    if (!user) throw new UnauthorizedException('Usuario no existe');

    const isValid = await this.encryption.compare(pass, user.passwordHash);
    if (!isValid) throw new UnauthorizedException('Password incorrecto');

    return this.generateToken(user);
  }

  async loginWithGoogle(googleToken: string) {
    try {
      const response = await axios.get(
        `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${googleToken}`,
      );
      const googleUser = response.data;
      const user = { id: 'google_1', email: googleUser.email, role: 'user' };

      return this.generateToken(user);
    } catch {
      throw new UnauthorizedException('Token de Google inválido');
    }
  }

  async loginWithGitHub(githubToken: string) {
    try {
      const response = await axios.get('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${githubToken}` },
      });
      const githubUser = response.data;

      const user = { id: 'github_1', email: githubUser.email, role: 'dev' };

      return this.generateToken(user);
    } catch {
      throw new UnauthorizedException('Token de GitHub inválido');
    }
  }

  private generateToken(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      accessToken: this.tokenService.sign(payload),
    };
  }
}
