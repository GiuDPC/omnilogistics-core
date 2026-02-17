import { LedgerAccount } from './ledger-account.entity';
import { Money } from '../value-objects/money.vo';
import { Currency } from '../value-objects/currency.enum';

describe('LedgerAccount Entity', () => {
  it('should initialize with distinct ID and zero balance', () => {
    const account = new LedgerAccount('acc-123', Currency.USD);
    expect(account.id).toBe('acc-123');
    expect(account.balance.amount).toBe(0);
    expect(account.balance.currency).toBe('USD');
  });

  it('should deposit money correctly', () => {
    const account = new LedgerAccount('acc-123', Currency.USD);
    const depositAmount = new Money(50, Currency.USD);
    account.deposit(depositAmount);
    expect(account.balance.amount).toBe(50);
  });

  it('should throw error when depositing different currency', () => {
    const account = new LedgerAccount('acc-123', Currency.USD);
    const ves = new Money(100, Currency.VES);
    expect(() => account.deposit(ves)).toThrow('Currency mismatch');
  });

  it('should withdraw money if sufficient funds', () => {
    const account = new LedgerAccount('acc-123', Currency.USD);
    account.deposit(new Money(100, Currency.USD));
    account.withdraw(new Money(40, Currency.USD));
    expect(account.balance.amount).toBe(60);
  });

  it('should throw error on insufficient funds', () => {
    const account = new LedgerAccount('acc-123', Currency.USD);
    const withdrawAmount = new Money(10, Currency.USD);
    expect(() => account.withdraw(withdrawAmount)).toThrow(
      'Insufficient funds',
    );
  });
});
