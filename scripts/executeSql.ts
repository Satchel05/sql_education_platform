import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import { validateResponse } from './validateResponse';
dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

interface RunResult {
  passed: boolean;
  actualRows: Record<string, unknown>[];
  expectedRows: Record<string, unknown>[];
  executionMs: number;
  error?: string;
}

const expectedRows = [
  {
    id: 1,
    first_name: 'Juana',
    email: 'Marianne80@gmail.com',
    department_id: 1,
    manager_id: null,
    salary: '69891',
    hire_date: '2019-09-07T07:00:00.000Z',
    last_name: 'Moore',
  },
];

export const executeSQL = async (sql: string): Promise<RunResult> => {
  const client = await pool.connect();
  const start = Date.now();
  let actualRows: Record<string, unknown>[] = [];
  try {
    validateResponse(sql);

    const TIMEOUT_MS = 5000;
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(`Query timed out after ${TIMEOUT_MS}ms`)),
        TIMEOUT_MS,
      ),
    );

    await client.query('BEGIN');
    const result = await Promise.race([client.query(sql), timeout]);
    actualRows = result.rows;

    const runResult: RunResult = {
      passed: JSON.stringify(actualRows) === JSON.stringify(expectedRows),
      actualRows,
      expectedRows,
      executionMs: Date.now() - start,
    };

    return runResult;
  } catch (err) {
    await client.query('ROLLBACK');
    return {
      passed: false,
      actualRows,
      expectedRows,
      executionMs: Date.now() - start,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    client.release();
  }
};

executeSQL('SELECT pg_sleep(10)').then(console.log);
