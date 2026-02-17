import { ILedgerRepository } from '../../domain/ports/ledger.repository';
import { Money } from '../../domain/value-objects/money.vo';
import { Currency } from '../../domain/value-objects/currency.enum';

export class TransferFundsUseCase {
  constructor(private readonly repo: ILedgerRepository) {}

  async execute(
    sourceId: string,
    destinationId: string,
    amount: number,
    currency: string,
  ): Promise<void> {
    const source = await this.repo.findById(sourceId);
    const destination = await this.repo.findById(destinationId);

    if (!source || !destination) {
      throw new Error('Account not found');
    }

    const transferAmount = new Money(amount, currency as Currency);
    source.withdraw(transferAmount);
    destination.deposit(transferAmount);

    await this.repo.save(source);
    await this.repo.save(destination);
  }
}
