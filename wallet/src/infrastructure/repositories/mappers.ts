import type { Account as PrismaAccount } from '@prisma/client';
import { Account } from '../../domain/entities/Account.js';
import { Document } from '../../domain/value-objects/Document.js';
import { Money } from '../../domain/value-objects/Money.js';


export const AccountMapper = {
  toDomain(row: PrismaAccount): Account {
    return Account.reconstitute({
      id: row.id,
      document: Document.create(row.document),
      balance: Money.fromCents(row.balanceCents),
    });
  },
};
