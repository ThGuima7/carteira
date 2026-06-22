import { describe, it, expect } from 'vitest';
import { Money } from './Money.js';
import { Document } from './Document.js';
import { InvalidAmountError, InvalidDocumentError } from '../errors/DomainErrors.js';

describe('Money', () => {
  it('evita problemas de float: 0.1 + 0.2 = 0.30', () => {
    const total = Money.fromDecimal(0.1).add(Money.fromDecimal(0.2));
    expect(total.toCents()).toBe(30);
    expect(total.toDecimal()).toBe(0.3);
  });

  it('rejeita valores negativos', () => {
    expect(() => Money.fromDecimal(-1)).toThrow(InvalidAmountError);
    expect(() => Money.fromCents(-1)).toThrow(InvalidAmountError);
  });

  it('rejeita centavos não-inteiros', () => {
    expect(() => Money.fromCents(10.5)).toThrow(InvalidAmountError);
  });

  it('subtração não pode ficar negativa', () => {
    expect(() => Money.fromCents(100).subtract(Money.fromCents(200))).toThrow(
      InvalidAmountError,
    );
  });
});

describe('Document', () => {
  it('valida um CPF correto', () => {
    const doc = Document.create('529.982.247-25'); // CPF válido conhecido
    expect(doc.getType()).toBe('CPF');
    expect(doc.getValue()).toBe('52998224725');
  });

  it('rejeita CPF com dígito verificador errado', () => {
    expect(() => Document.create('529.982.247-24')).toThrow(InvalidDocumentError);
  });

  it('rejeita sequência repetida', () => {
    expect(() => Document.create('111.111.111-11')).toThrow(InvalidDocumentError);
  });

  it('rejeita tamanho inválido', () => {
    expect(() => Document.create('123')).toThrow(InvalidDocumentError);
  });
});
