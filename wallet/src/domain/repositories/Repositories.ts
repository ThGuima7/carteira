import { Account } from '../entities/Account.js';
import { Transaction } from '../entities/Transaction.js';
import { Document } from '../value-objects/Document.js';


export interface IAccountRepository {
  findById(id: string): Promise<Account | null>;
  findByDocument(document: Document): Promise<Account | null>;
  create(account: Account): Promise<void>;

  save(account: Account): Promise<void>;
}

export interface ITransactionRepository {
  create(transaction: Transaction): Promise<void>;
}


export interface UnitOfWorkContext {
  accounts: IAccountRepository;
  transactions: ITransactionRepository;
}

export interface IUnitOfWork {


  runInTransaction<T>(work: (ctx: UnitOfWorkContext) => Promise<T>): Promise<T>;
}
