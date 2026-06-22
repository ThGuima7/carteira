import { InvalidDocumentError } from '../errors/DomainErrors.js';

export type DocumentType = 'CPF' | 'CNPJ';


export class Document {
  private readonly digits: string;
  private readonly type: DocumentType;

  private constructor(digits: string, type: DocumentType) {
    this.digits = digits;
    this.type = type;
  }

  public static create(raw: string): Document {
    const digits = (raw ?? '').replace(/\D/g, '');

    if (digits.length === 11) {
      if (!Document.isValidCPF(digits)) {
        throw new InvalidDocumentError('CPF inválido.');
      }
      return new Document(digits, 'CPF');
    }

    if (digits.length === 14) {
      if (!Document.isValidCNPJ(digits)) {
        throw new InvalidDocumentError('CNPJ inválido.');
      }
      return new Document(digits, 'CNPJ');
    }

    throw new InvalidDocumentError(
      'Documento deve ter 11 dígitos (CPF) ou 14 dígitos (CNPJ).',
    );
  }

  public getValue(): string {
    return this.digits;
  }

  public getType(): DocumentType {
    return this.type;
  }

  public equals(other: Document): boolean {
    return this.digits === other.digits;
  }


  private static isValidCPF(cpf: string): boolean {

    if (/^(\d)\1{10}$/.test(cpf)) return false;

    const calcDigit = (slice: string, factorStart: number): number => {
      let sum = 0;
      let factor = factorStart;
      for (const ch of slice) {
        sum += Number(ch) * factor;
        factor -= 1;
      }
      const mod = (sum * 10) % 11;
      return mod === 10 ? 0 : mod;
    };

    const d1 = calcDigit(cpf.slice(0, 9), 10);
    if (d1 !== Number(cpf[9])) return false;

    const d2 = calcDigit(cpf.slice(0, 10), 11);
    if (d2 !== Number(cpf[10])) return false;

    return true;
  }


  private static isValidCNPJ(cnpj: string): boolean {
    if (/^(\d)\1{13}$/.test(cnpj)) return false;

    const calcDigit = (length: number): number => {
      const weights =
        length === 12
          ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
          : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
      let sum = 0;
      for (let i = 0; i < length; i += 1) {
        sum += Number(cnpj[i]) * (weights[i] as number);
      }
      const mod = sum % 11;
      return mod < 2 ? 0 : 11 - mod;
    };

    const d1 = calcDigit(12);
    if (d1 !== Number(cnpj[12])) return false;

    const d2 = calcDigit(13);
    if (d2 !== Number(cnpj[13])) return false;

    return true;
  }
}
