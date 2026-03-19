import { TransferFundsUseCase } from './transfer-funds.use-case';
import { ILedgerRepository } from '../../domain/ports/ledger.repository';
import { LedgerAccount } from '../../domain/entities/ledger-account.entity';
import { Money } from '../../domain/value-objects/money.vo';
import { Currency } from '../../domain/value-objects/currency.enum';

class MockLedgerRepository implements ILedgerRepository {
  private db = new Map<string, LedgerAccount>();

  async findById(id: string): Promise<LedgerAccount | null> {
    return this.db.get(id) || null;
  }
  async save(account: LedgerAccount): Promise<void> {
    this.db.set(account.id, account);
  }
  seed(account: LedgerAccount) {
    this.db.set(account.id, account);
  }
}

describe('TransferFunds Use Case', () => {
  let useCase: TransferFundsUseCase;
  let repo: MockLedgerRepository;

  beforeEach(() => {
    repo = new MockLedgerRepository();
    // Inyección de Dependencias Manual (Sin NestJS aún)
    useCase = new TransferFundsUseCase(repo);
  });

  it('should transfer funds correctly', async () => {
    // A. Preparar datos (Arrance)
    const source = new LedgerAccount('acc-1', Currency.USD);
    source.deposit(new Money(100, Currency.USD));
    repo.seed(source);

    const dest = new LedgerAccount('acc-2', Currency.USD);
    repo.seed(dest);

    // B. Ejecutar Caso de Uso (Act)
    // sourceId, destId, amount, currency
    await useCase.execute('acc-1', 'acc-2', 50, 'USD');

    // C. Verificar (Assert)
    const updatedSource = await repo.findById('acc-1');
    const updatedDest = await repo.findById('acc-2');

    expect(updatedSource!.balance.amount).toBe(50);
    expect(updatedDest!.balance.amount).toBe(50);
  });
});
