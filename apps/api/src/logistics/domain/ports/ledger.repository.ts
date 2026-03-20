import { LedgerAccount } from '../entities/ledger-account.entity';

export interface ILedgerRepository {
  findById(id: string): Promise<LedgerAccount | null>;
  save(account: LedgerAccount): Promise<void>;
}
