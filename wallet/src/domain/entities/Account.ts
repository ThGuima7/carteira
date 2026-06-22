import { Money } from '../value-objects/Money.js';
import { Document } from '../value-objects/Document.js';
import {
  InsufficientFundsError,
  InvalidAmountError,
} from '../errors/DomainErrors.js';

interface AccountProps {
  id: string;
  document: Document;
  balance: Money;
}



export class Account {
  private readonly _id: string;
  private readonly _document: Document;
  private _balance: Money;

  private constructor(props: AccountProps) {
    this._id = props.id;
    this._document = props.document;
    this._balance = props.balance;
  }



  public static open(id: string, document: Document): Account {
    return new Account({ id, document, balance: Money.zero() });
  }


  public static reconstitute(props: AccountProps): Account {
    return new Account(props);
  }

  public get id(): string {
    return this._id;
  }

  public get document(): Document {
    return this._document;
  }

  public get balance(): Money {
    return this._balance;
  }


  public credit(amount: Money): void {
    if (amount.isZero()) {
      throw new InvalidAmountError('Valor de crédito deve ser maior que zero.');
    }
    this._balance = this._balance.add(amount);
  }


  
  public debit(amount: Money): void {
    if (amount.isZero()) {
      throw new InvalidAmountError('Valor de débito deve ser maior que zero.');
    }
    if (!this._balance.isGreaterThanOrEqual(amount)) {
      throw new InsufficientFundsError();
    }
    this._balance = this._balance.subtract(amount);
  }
}
