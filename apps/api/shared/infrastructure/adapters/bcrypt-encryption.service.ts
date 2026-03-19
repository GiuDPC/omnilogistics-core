import { Injectable } from '@nestjs/common';
import { IEncryptionService } from '../../domain/ports/encryption.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class BcryptEncryptionService implements IEncryptionService {
  async hash(value: string): Promise<string> {
    const saltRounds = 10;
    return bcrypt.hash(value, saltRounds);
  }

  async compare(value: string, hash: string): Promise<boolean> {
    return bcrypt.compare(value, hash);
  }
}
