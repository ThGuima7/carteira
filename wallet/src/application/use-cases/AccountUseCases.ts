import {
  IAccountRepository,
  ITransactionRepository,
  IUnitOfWork,
} from '../../domain/repositories/Repositories.js';
import { Account } from '../../domain/entities/Account.js';
import { Transaction } from '../../domain/entities/Transaction.js';
import { Document } from '../../domain/value-objects/Document.js';
import { Money } from '../../domain/value-objects/Money.js';
import { AccountNotFoundError } from '../../domain/errors/DomainErrors.js';
import { IIdGenerator } from './ports.js';





export class OpenAccountUseCase {
  constructor(
    private readonly accounts: IAccountRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  public async execute(input: { document: string }): Promise<{ accountId: string }> {
    const document = Document.create(input.document);
    const account = Account.open(this.idGenerator.generate(), document);
    await this.accounts.create(account);
    return { accountId: account.id };
  }
}


export class DepositUseCase {
  constructor(
    private readonly uow: IUnitOfWork,
    private readonly idGenerator: IIdGenerator,
  ) {}

  public async execute(input: { accountId: string; amountInCents: number }) {
    const amount = Money.fromCents(input.amountInCents);
    return this.uow.runInTransaction(async (ctx) => {
      const account = await ctx.accounts.findById(input.accountId);
      if (!account) throw new AccountNotFoundError(input.accountId);

      account.credit(amount);
      await ctx.accounts.save(account);

      await ctx.transactions.create(
        Transaction.create({
          id: this.idGenerator.generate(),
          type: 'DEPOSIT',
          amount,
          toAccountId: account.id,
        }),
      );
      return { balanceCents: account.balance.toCents() };
    });
  }
}


export class WithdrawUseCase {
  constructor(
    private readonly uow: IUnitOfWork,
    private readonly idGenerator: IIdGenerator,
  ) {}

  public async execute(input: { accountId: string; amountInCents: number }) {
    const amount = Money.fromCents(input.amountInCents);
    return this.uow.runInTransaction(async (ctx) => {
      const account = await ctx.accounts.findById(input.accountId);
      if (!account) throw new AccountNotFoundError(input.accountId);

      account.debit(amount);
      await ctx.accounts.save(account);

      await ctx.transactions.create(
        Transaction.create({
          id: this.idGenerator.generate(),
          type: 'WITHDRAWAL',
          amount,
          fromAccountId: account.id,
        }),
      );
      return { balanceCents: account.balance.toCents() };
    });
  }
}
