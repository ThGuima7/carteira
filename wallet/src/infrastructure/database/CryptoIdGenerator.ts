import { randomUUID } from 'node:crypto';
import { IIdGenerator } from '../../application/use-cases/ports.js';


export class CryptoIdGenerator implements IIdGenerator {
  generate(): string {
    return randomUUID();
  }
}
