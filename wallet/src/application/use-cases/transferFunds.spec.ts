import { describe, it, expect, beforeEach } from 'vitest';
import { TransferFundsUseCase } from './TransferFundsUseCase.js';
import {
  InMemoryAccountRepository,
  InMemoryTransactionRepository,
  InMemoryUnitOfWork,
  SequentialIdGenerator,
} from '../../test/inMemory.js';
import { Account } from '../../domain/entities/Account.js';
import { Document } from '../../domain/value-objects/Document.js';
import { Money } from '../../domain/value-objects/Money.js';
import {
  InsufficientFundsError,
  SameAccountTransferError,
  AccountNotFoundError,
} from '../../domain/errors/DomainErrors.js';

const docA = Document.create('529.982.247-25');
const docB = Document.create('168.995.350-09');

let accounts: InMemoryAccountRepository;
let transactions: InMemoryTransactionRepository;
let uow: InMemoryUnitOfWork;
let useCase: TransferFundsUseCase;

beforeEach(() => {
  accounts = new InMemoryAccountRepository();
  transactions = new InMemoryTransactionRepository();
  uow = new InMemoryUnitOfWork(accounts, transactions);
  useCase = new TransferFundsUseCase(uow, new SequentialIdGenerator());
});

function seed(id: string, doc: Document, cents: number): Account {
  const acc = Account.open(id, doc);
  if (cents > 0) acc.credit(Money.fromCents(cents));
  accounts.items.set(id, acc);
  return acc;
}

describe('TransferFundsUseCase', () => {
  it('transfere com sucesso: conservação de saldo (nada some, nada surge)', async () => {
    seed('A', docA, 10000);
    seed('B', docB, 0);

    const totalBefore = 10000;
    const out = await useCase.execute({ fromAccountId: 'A', toAccountId: 'B', amountInCents: 3000 });

    expect(out.fromBalanceCents).toBe(7000);
    expect(out.toBalanceCents).toBe(3000);
    expect(out.fromBalanceCents + out.toBalanceCents).toBe(totalBefore);
    expect(transactions.items).toHaveLength(1);
    expect(transactions.items[0]!.type).toBe('TRANSFER');
  });

  it('saldo insuficiente: lança erro e NÃO altera nenhuma conta (rollback)', async () => {
    seed('A', docA, 1000);
    seed('B', docB, 500);

    await expect(
      useCase.execute({ fromAccountId: 'A', toAccountId: 'B', amountInCents: 2000 }),
    ).rejects.toThrow(InsufficientFundsError);

 
    expect(accounts.items.get('A')!.balance.toCents()).toBe(1000);
    expect(accounts.items.get('B')!.balance.toCents()).toBe(500);
    expect(transactions.items).toHaveLength(0);
  });

  it('rejeita transferência para a mesma conta', async () => {
    seed('A', docA, 1000);
    await expect(
      useCase.execute({ fromAccountId: 'A', toAccountId: 'A', amountInCents: 100 }),
    ).rejects.toThrow(SameAccountTransferError);
  });

  it('falha se a conta de destino não existe', async () => {
    seed('A', docA, 1000);
    await expect(
      useCase.execute({ fromAccountId: 'A', toAccountId: 'X', amountInCents: 100 }),
    ).rejects.toThrow(AccountNotFoundError);

    expect(accounts.items.get('A')!.balance.toCents()).toBe(1000);
  });
});
