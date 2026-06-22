import type { FastifyInstance } from 'fastify';
import { prisma } from '../../infrastructure/database/prisma.js';
import { PrismaUnitOfWork } from '../../infrastructure/database/PrismaUnitOfWork.js';
import { CryptoIdGenerator } from '../../infrastructure/database/CryptoIdGenerator.js';
import { PrismaAccountRepository } from '../../infrastructure/repositories/PrismaRepositories.js';
import { OpenAccountUseCase, DepositUseCase, WithdrawUseCase } from '../../application/use-cases/AccountUseCases.js';
import { TransferFundsUseCase } from '../../application/use-cases/TransferFundsUseCase.js';
import { ApplyCashbackUseCase } from '../../application/use-cases/ApplyCashbackUseCase.js';
import { mapDomainErrorToHttp } from '../httpErrorMap.js';


export async function registerRoutes(app: FastifyInstance): Promise<void> {
  const uow = new PrismaUnitOfWork(prisma);
  const idGenerator = new CryptoIdGenerator();
  const accountRepo = new PrismaAccountRepository(prisma);

  const openAccount = new OpenAccountUseCase(accountRepo, idGenerator);
  const deposit = new DepositUseCase(uow, idGenerator);
  const withdraw = new WithdrawUseCase(uow, idGenerator);
  const transfer = new TransferFundsUseCase(uow, idGenerator);
  const cashback = new ApplyCashbackUseCase(uow, idGenerator);


  const handle = async (reply: any, fn: () => Promise<unknown>) => {
    try {
      return await fn();
    } catch (err) {
      const { status, body } = mapDomainErrorToHttp(err);
      return reply.status(status).send(body);
    }
  };

  app.post('/accounts', async (req, reply) => {
    const { document } = req.body as { document: string };
    const result = await handle(reply, () => openAccount.execute({ document }));
    if (reply.sent) return;
    return reply.status(201).send(result);
  });

  app.get('/accounts/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const account = await accountRepo.findById(id);
    if (!account) return reply.status(404).send({ error: 'AccountNotFoundError' });
    return reply.send({
      id: account.id,
      document: account.document.getValue(),
      balanceCents: account.balance.toCents(),
      balance: account.balance.format(),
    });
  });

  app.post('/accounts/:id/deposit', async (req, reply) => {
    const { id } = req.params as { id: string };
    const { amountInCents } = req.body as { amountInCents: number };
    const result = await handle(reply, () => deposit.execute({ accountId: id, amountInCents }));
    if (reply.sent) return;
    return reply.send(result);
  });

  app.post('/accounts/:id/withdraw', async (req, reply) => {
    const { id } = req.params as { id: string };
    const { amountInCents } = req.body as { amountInCents: number };
    const result = await handle(reply, () => withdraw.execute({ accountId: id, amountInCents }));
    if (reply.sent) return;
    return reply.send(result);
  });


  app.post('/transfer', async (req, reply) => {
    const { fromAccountId, toAccountId, amountInCents } = req.body as {
      fromAccountId: string;
      toAccountId: string;
      amountInCents: number;
    };
    const result = await handle(reply, () =>
      transfer.execute({ fromAccountId, toAccountId, amountInCents }),
    );
    if (reply.sent) return;
    return reply.send(result);
  });

  app.post('/accounts/:id/cashback', async (req, reply) => {
    const { id } = req.params as { id: string };
    const { amountInCents } = req.body as { amountInCents: number };
    const result = await handle(reply, () => cashback.execute({ accountId: id, amountInCents }));
    if (reply.sent) return;
    return reply.send(result);
  });
}
