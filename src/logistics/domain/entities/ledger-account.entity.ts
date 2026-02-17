import { Money } from '../value-objects/money.vo';
import { Currency } from '../value-objects/currency.enum';

export class LedgerAccount {
  private _balance: Money;

  constructor(
    public readonly id: string,
    public readonly currency: string,
  ) {
    this._balance = new Money(0, currency as Currency);
  }
  get balance(): Money {
    return this._balance;
  }
  deposit(amount: Money): void {
    if (amount.currency !== this.currency) {
      throw new Error('Currency mismatch');
    }
    this._balance = this._balance.add(amount);
  }

  withdraw(amount: Money): void {
    if (amount.currency !== this.currency) {
      throw new Error('Currency mismatch');
    }
    if (amount.amount > this._balance.amount) {
      throw new Error('Insufficient funds');
    }
    const newAmount = this._balance.amount - amount.amount;
    this._balance = new Money(newAmount, this.currency as Currency);
  }
}
