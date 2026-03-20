import { Money } from './money.vo';
import { Currency } from './currency.enum';

describe('Money Value Object', () => {
  it('should create a valid money instance', () => {
    const price = new Money(100, Currency.VES);
    expect(price.amount).toBe(100);
    expect(price.currency).toBe('VES');
  });

  it('should throw error if amount is negative', () => {
    expect(() => new Money(-50, Currency.USD)).toThrow(
      'Amount cannot be negative',
    );
  });

  it('should add two money instances correctly', () => {
    const m1 = new Money(50, Currency.USD);
    const m2 = new Money(20, Currency.USD);
    const result = m1.add(m2);
    expect(result.amount).toBe(70);
  });

  it('should throw error when adding different currencies', () => {
    const m1 = new Money(50, Currency.USD);
    const m2 = new Money(100, Currency.VES);
    expect(() => m1.add(m2)).toThrow('Cannot add different currencies');
  });
});
