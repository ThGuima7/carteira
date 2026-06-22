import { IUnitOfWork } from '../../domain/repositories/Repositories.js';
import { Money } from '../../domain/value-objects/Money.js';
import { Transaction } from '../../domain/entities/Transaction.js';
import {
  AccountNotFoundError,
  SameAccountTransferError,
} from '../../domain/errors/DomainErrors.js';
import { IIdGenerator } from './ports.js';

export interface TransferFundsInput {
  fromAccountId: string;
  toAccountId: string;
 
  amountInCents: number;
}

export interface TransferFundsOutput {
  transactionId: string;
  fromBalanceCents: number;
  toBalanceCents: number;
}


export class TransferFundsUseCase {
  constructor(
    private readonly uow: IUnitOfWork,
    private readonly idGenerator: IIdGenerator,
  ) {}

  public async execute(input: TransferFundsInput): Promise<TransferFundsOutput> {
    if (input.fromAccountId === input.toAccountId) {
      throw new SameAccountTransferError();
    }


    const amount = Money.fromCents(input.amountInCents);

    return this.uow.runInTransaction(async (ctx) => {
      const from = await ctx.accounts.findById(input.fromAccountId);
      if (!from) throw new AccountNotFoundError(input.fromAccountId);

      const to = await ctx.accounts.findById(input.toAccountId);
      if (!to) throw new AccountNotFoundError(input.toAccountId);


      from.debit(amount);
      to.credit(amount);

      await ctx.accounts.save(from);
      await ctx.accounts.save(to);

      const transaction = Transaction.create({
        id: this.idGenerator.generate(),
        type: 'TRANSFER',
        amount,
        fromAccountId: from.id,
        toAccountId: to.id,
      });
      await ctx.transactions.create(transaction);

      return {
        transactionId: transaction.id,
        fromBalanceCents: from.balance.toCents(),
        toBalanceCents: to.balance.toCents(),
      };
    });
  }
}
