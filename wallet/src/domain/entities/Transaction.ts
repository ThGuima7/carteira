import { Money } from '../value-objects/Money.js';



export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'CASHBACK';

interface TransactionProps {
  id: string;
  type: TransactionType;
  amount: Money;

  fromAccountId: string | null;

  toAccountId: string | null;
  createdAt: Date;
}



export class Transaction {
  private readonly props: TransactionProps;

  private constructor(props: TransactionProps) {
    this.props = props;
  }

  public static create(params: {
    id: string;
    type: TransactionType;
    amount: Money;
    fromAccountId?: string | null;
    toAccountId?: string | null;
    createdAt?: Date;
  }): Transaction {
    return new Transaction({
      id: params.id,
      type: params.type,
      amount: params.amount,
      fromAccountId: params.fromAccountId ?? null,
      toAccountId: params.toAccountId ?? null,
      createdAt: params.createdAt ?? new Date(),
    });
  }

  public get id(): string {
    return this.props.id;
  }
  public get type(): TransactionType {
    return this.props.type;
  }
  public get amount(): Money {
    return this.props.amount;
  }
  public get fromAccountId(): string | null {
    return this.props.fromAccountId;
  }
  public get toAccountId(): string | null {
    return this.props.toAccountId;
  }
  public get createdAt(): Date {
    return this.props.createdAt;
  }
}
