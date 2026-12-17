import { Pool } from 'pg';

export function criarPool(connectionString: string): Pool {
  return new Pool({ connectionString, max: 10 });
}
