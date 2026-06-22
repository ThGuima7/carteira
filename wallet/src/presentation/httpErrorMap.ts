import {
  DomainError,
  InsufficientFundsError,
  InvalidAmountError,
  InvalidDocumentError,
  AccountNotFoundError,
  SameAccountTransferError,
} from '../domain/errors/DomainErrors.js';


export function mapDomainErrorToHttp(err: unknown): { status: number; body: { error: string; message: string } } {
  if (err instanceof AccountNotFoundError) {
    return { status: 404, body: { error: err.name, message: err.message } };
  }
  if (err instanceof InsufficientFundsError) {
    return { status: 422, body: { error: err.name, message: err.message } };
  }
  if (
    err instanceof InvalidAmountError ||
    err instanceof InvalidDocumentError ||
    err instanceof SameAccountTransferError
  ) {
    return { status: 400, body: { error: err.name, message: err.message } };
  }
  if (err instanceof DomainError) {
    return { status: 400, body: { error: err.name, message: err.message } };
  }
  const message = err instanceof Error ? err.message : 'Erro interno.';
  return { status: 500, body: { error: 'InternalServerError', message } };
}
