import {
  IAccountRepository,
  ITransactionRepository,
  IUnitOfWork,
  UnitOfWorkContext,
} from '../domain/repositories/Repositories.js';
import { Account } from '../domain/entities/Account.js';
import { Transaction } from '../domain/entities/Transaction.js';
import { Document } from '../domain/value-objects/Document.js';
import { IIdGenerator } from '../application/use-cases/ports.js';


export class InMemoryAccountRepository implements IAccountRepository {
  public items = new Map<string, Account>();

  async findById(id: string): Promise<Account | null> {
    return this.items.get(id) ?? null;
  }
  async findByDocument(document: Document): Promise<Account | null> {
    for (const acc of this.items.values()) {
      if (acc.document.equals(document)) return acc;
    }
    return null;
  }
  async create(account: Account): Promise<void> {
    this.items.set(account.id, account);
  }
  async save(account: Account): Promise<void> {
    this.items.set(account.id, account);
  }
}

export class InMemoryTransactionRepository implements ITransactionRepository {
  public items: Transaction[] = [];
  async create(transaction: Transaction): Promise<void> {
    this.items.push(transaction);
  }
}


export class InMemoryUnitOfWork implements IUnitOfWork {
  constructor(
    private readonly accounts: InMemoryAccountRepository,
    private readonly transactions: InMemoryTransactionRepository,
  ) {}

  async runInTransaction<T>(
    work: (ctx: UnitOfWorkContext) => Promise<T>,
  ): Promise<T> {

    const accountsSnapshot = new Map<string, Account>();
    for (const [id, acc] of this.accounts.items) {
      accountsSnapshot.set(
        id,
        Account.reconstitute({
          id: acc.id,
          document: acc.document,
          balance: acc.balance,
        }),
      );
    }
    const txSnapshot = [...this.transactions.items];

    try {
      return await work({ accounts: this.accounts, transactions: this.transactions });
    } catch (err) {

      this.accounts.items = accountsSnapshot;
      this.transactions.items = txSnapshot;
      throw err;
    }
  }
}

export class SequentialIdGenerator implements IIdGenerator {
  private n = 0;
  generate(): string {
    this.n += 1;
    return `id-${this.n}`;
  }
}
