import { Pool } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function run() {
  const client = await pool.connect();

  try {
    await pool.query(`
        DROP TABLE IF EXISTS spike_test;
        CREATE TABLE spike_test (id SERIAL, val TEXT);
        INSERT INTO spike_test (val) VALUES ('original');
        `);

    await client.query('BEGIN');
    await client.query(`UPDATE spike_test SET val = 'mutated'`);
    const insideTransactionValue = await client.query(
      `SELECT val FROM spike_test`,
    );
    console.log('Inside txn:', insideTransactionValue.rows[0].val);

    await client.query('ROLLBACK');

    const outsideTranscationValue = await client.query(
      'SELECT val FROM spike_test',
    );

    console.log('After rollback:', outsideTranscationValue.rows[0].val);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error(err);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
