import { InvalidAmountError } from '../errors/DomainErrors.js';


export class Money {

  private readonly cents: number;

  private constructor(cents: number) {
    this.cents = cents;
  }


  public static fromCents(cents: number): Money {
    if (!Number.isInteger(cents)) {
      throw new InvalidAmountError('Centavos devem ser um número inteiro.');
    }
    if (cents < 0) {
      throw new InvalidAmountError('Valor monetário não pode ser negativo.');
    }
    return new Money(cents);
  }



  public static fromDecimal(amount: number): Money {
    if (typeof amount !== 'number' || Number.isNaN(amount) || !Number.isFinite(amount)) {
      throw new InvalidAmountError('Valor monetário inválido.');
    }
    if (amount < 0) {
      throw new InvalidAmountError('Valor monetário não pode ser negativo.');
    }

    const cents = Math.round(amount * 100);
    return new Money(cents);
  }

  public static zero(): Money {
    return new Money(0);
  }

  public add(other: Money): Money {
    return new Money(this.cents + other.cents);
  }


  public subtract(other: Money): Money {
    const result = this.cents - other.cents;
    if (result < 0) {
      throw new InvalidAmountError('Resultado da subtração não pode ser negativo.');
    }
    return new Money(result);
  }

  public isGreaterThan(other: Money): boolean {
    return this.cents > other.cents;
  }

  public isGreaterThanOrEqual(other: Money): boolean {
    return this.cents >= other.cents;
  }

  public isZero(): boolean {
    return this.cents === 0;
  }

  public equals(other: Money): boolean {
    return this.cents === other.cents;
  }

  public toCents(): number {
    return this.cents;
  }

  public toDecimal(): number {
    return this.cents / 100;
  }


  public format(locale = 'pt-BR', currency = 'BRL'): string {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(
      this.toDecimal(),
    );
  }
}
