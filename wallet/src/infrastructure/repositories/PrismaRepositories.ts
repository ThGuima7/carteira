import type { PrismaClient, Prisma } from '@prisma/client';
import {
  IAccountRepository,
  ITransactionRepository,
} from '../../domain/repositories/Repositories.js';
import { Account } from '../../domain/entities/Account.js';
import { Transaction } from '../../domain/entities/Transaction.js';
import { Document } from '../../domain/value-objects/Document.js';
import { AccountMapper } from './mappers.js';


export type PrismaLike = PrismaClient | Prisma.TransactionClient;

export class PrismaAccountRepository implements IAccountRepository {
  constructor(private readonly client: PrismaLike) {}

  async findById(id: string): Promise<Account | null> {
    const row = await this.client.account.findUnique({ where: { id } });
    return row ? AccountMapper.toDomain(row) : null;
  }

  async findByDocument(document: Document): Promise<Account | null> {
    const row = await this.client.account.findUnique({
      where: { document: document.getValue() },
    });
    return row ? AccountMapper.toDomain(row) : null;
  }

  async create(account: Account): Promise<void> {
    await this.client.account.create({
      data: {
        id: account.id,
        document: account.document.getValue(),
        balanceCents: account.balance.toCents(),
      },
    });
  }

  async save(account: Account): Promise<void> {
    await this.client.account.update({
      where: { id: account.id },
      data: { balanceCents: account.balance.toCents() },
    });
  }
}

export class PrismaTransactionRepository implements ITransactionRepository {
  constructor(private readonly client: PrismaLike) {}

  async create(transaction: Transaction): Promise<void> {
    await this.client.transaction.create({
      data: {
        id: transaction.id,
        type: transaction.type,
        amountCents: transaction.amount.toCents(),
        fromAccountId: transaction.fromAccountId,
        toAccountId: transaction.toAccountId,
        createdAt: transaction.createdAt,
      },
    });
  }
}
