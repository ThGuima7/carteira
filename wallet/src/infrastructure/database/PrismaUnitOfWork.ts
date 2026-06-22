import type { PrismaClient } from '@prisma/client';
import {
  IUnitOfWork,
  UnitOfWorkContext,
} from '../../domain/repositories/Repositories.js';
import {
  PrismaAccountRepository,
  PrismaTransactionRepository,
} from '../repositories/PrismaRepositories.js';


export class PrismaUnitOfWork implements IUnitOfWork {
  constructor(private readonly prisma: PrismaClient) {}

  async runInTransaction<T>(
    work: (ctx: UnitOfWorkContext) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      const ctx: UnitOfWorkContext = {
        accounts: new PrismaAccountRepository(tx),
        transactions: new PrismaTransactionRepository(tx),
      };
      return work(ctx);
    });
  }
}
