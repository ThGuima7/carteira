import { describe, it, expect } from 'vitest';
import { Account } from './Account.js';
import { Document } from '../value-objects/Document.js';
import { Money } from '../value-objects/Money.js';
import { InsufficientFundsError } from '../errors/DomainErrors.js';

const doc = Document.create('529.982.247-25');

describe('Account', () => {
  it('nasce com saldo zerado', () => {
    const acc = Account.open('acc-1', doc);
    expect(acc.balance.isZero()).toBe(true);
  });

  it('credita e debita corretamente', () => {
    const acc = Account.open('acc-1', doc);
    acc.credit(Money.fromCents(1000));
    acc.debit(Money.fromCents(400));
    expect(acc.balance.toCents()).toBe(600);
  });

  it('Regra de Ouro: não permite debitar mais que o saldo', () => {
    const acc = Account.open('acc-1', doc);
    acc.credit(Money.fromCents(500));
    expect(() => acc.debit(Money.fromCents(501))).toThrow(InsufficientFundsError);

    expect(acc.balance.toCents()).toBe(500);
  });
});
