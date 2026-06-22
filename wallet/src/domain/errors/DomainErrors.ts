
export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class InvalidAmountError extends DomainError {}

export class InvalidDocumentError extends DomainError {}


export class InsufficientFundsError extends DomainError {
  constructor(message = 'Saldo insuficiente para realizar a operação.') {
    super(message);
  }
}


export class AccountNotFoundError extends DomainError {
  constructor(accountId: string) {
    super(`Conta não encontrada: ${accountId}`);
  }
}


export class SameAccountTransferError extends DomainError {
  constructor() {
    super('Não é possível transferir para a mesma conta.');
  }
}
