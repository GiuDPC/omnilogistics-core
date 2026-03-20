import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { IEncryptionService } from '../domain/ports/encryption.service';
import { ITokenService } from '../domain/ports/token.service';
import { BcryptEncryptionService } from './adapters/bcrypt-encryption.service';
import { JwtTokenService } from './adapters/jwt-token.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: 'SUPER_SECRET_KEY_CAMBIAR_EN_PROD',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  providers: [
    JwtStrategy,
    {
      provide: 'IEncryptionService',
      useClass: BcryptEncryptionService,
    },
    {
      provide: 'ITokenService',
      useClass: JwtTokenService,
    },
  ],
  exports: ['IEncryptionService', 'ITokenService', JwtModule],
})
export class SecurityModule {}
