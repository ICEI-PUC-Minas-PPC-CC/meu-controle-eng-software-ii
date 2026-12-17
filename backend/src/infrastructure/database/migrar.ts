import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Pool } from 'pg';

export async function migrar(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      nome TEXT PRIMARY KEY,
      aplicada_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const diretorio = resolve(process.cwd(), 'migrations');
  const arquivos = (await readdir(diretorio))
    .filter((arquivo) => arquivo.endsWith('.sql'))
    .toSorted();

  for (const arquivo of arquivos) {
    const aplicada = await pool.query<{ existe: boolean }>(
      'SELECT EXISTS(SELECT 1 FROM schema_migrations WHERE nome = $1) AS existe',
      [arquivo],
    );
    if (aplicada.rows[0]?.existe) {
      continue;
    }

    const sql = await readFile(resolve(diretorio, arquivo), 'utf8');
    const cliente = await pool.connect();
    try {
      await cliente.query('BEGIN');
      await cliente.query(sql);
      await cliente.query('INSERT INTO schema_migrations (nome) VALUES ($1)', [arquivo]);
      await cliente.query('COMMIT');
    } catch (erro) {
      await cliente.query('ROLLBACK');
      throw erro;
    } finally {
      cliente.release();
    }
  }
}
