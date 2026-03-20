import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/persistence/prisma.service'; // Ajusta la ruta si es necesario (usa @shared/...)
import { ILedgerRepository } from '../../domain/ports/ledger.repository';
import { LedgerAccount } from '../../domain/entities/ledger-account.entity';
import { Money } from '../../domain/value-objects/money.vo';
import { Currency } from '../../domain/value-objects/currency.enum';

@Injectable()
export class PrismaLedgerRepository implements ILedgerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<LedgerAccount | null> {
    const data = await this.prisma.ledgerAccount.findUnique({
      where: { id },
    });
    if (!data) return null;

    const entity = new LedgerAccount(data.id, data.currency);

    entity.deposit(
      new Money(data.balance.toNumber(), data.currency as Currency),
    );

    return entity;
  }

  async save(account: LedgerAccount): Promise<void> {
    await this.prisma.ledgerAccount.upsert({
      where: { id: account.id },
      update: {
        balance: account.balance.amount,
        currency: account.balance.currency,
      },
      create: {
        id: account.id,
        balance: account.balance.amount,
        currency: account.balance.currency,
      },
    });
  }
}
