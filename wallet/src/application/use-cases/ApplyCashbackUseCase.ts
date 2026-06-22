import { IUnitOfWork } from '../../domain/repositories/Repositories.js';
import { Money } from '../../domain/value-objects/Money.js';
import { Transaction } from '../../domain/entities/Transaction.js';
import { AccountNotFoundError } from '../../domain/errors/DomainErrors.js';
import { IIdGenerator } from './ports.js';


export class ApplyCashbackUseCase {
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
          type: 'CASHBACK',
          amount,
          toAccountId: account.id,
        }),
      );
      return { balanceCents: account.balance.toCents() };
    });
  }
}
