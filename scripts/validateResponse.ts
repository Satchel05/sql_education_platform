// validation
import { Parser } from 'node-sql-parser';
const parser = new Parser();
const opt = { database: 'Postgresql' };

interface validationResponse {
  isValid: boolean;
  errorMessage: string;
}

const FORBIDDEN_OPERATIONS = ['drop', 'alter', 'create', 'truncate', 'replace'];

export const validateResponse = (sql: string): validationResponse => {
  try {
    const { ast } = parser.parse(sql, opt);
    const statementTypes = Array.isArray(ast) ? ast : [ast];

    const forbidden = statementTypes.filter((s) =>
      FORBIDDEN_OPERATIONS.includes(s.type),
    );

    if (forbidden.length > 0) {
      return {
        isValid: false,
        errorMessage: `Operation(s) "${forbidden
          .map((s) => s.type)
          .join(', ')
          .toUpperCase()}" are not allowed.`,
      };
    }

    return { isValid: true, errorMessage: '' };
  } catch (err) {
    return {
      isValid: false,
      errorMessage: `Invalid SQL: ${(err as Error).message}`,
    };
  }
};

// const tests = [
//   'SELECT * FROM taxi_trips',
//   'SELECT borough, COUNT(*) FROM taxi_trips JOIN taxi_zones ON taxi_trips.pickup_location_id = taxi_zones.location_id GROUP BY borough',
//   'DROP TABLE taxi_trips',
//   'ALTER TABLE taxi_trips ADD COLUMN foo TEXT',
//   'CREATE TABLE foo (id SERIAL)',
//   'TRUNCATE taxi_trips',
//   'DELETE FROM taxi_trips WHERE id = 1',
//   'INSERT INTO taxi_trips (fare_amount) VALUES (99)',
//   'UPDATE taxi_trips SET fare_amount = 0',
//   'SELECT 1; DROP TABLE taxi_trips',
// ];

// tests.forEach((sql) => console.log(sql, '\n', validateResponse(sql), '\n'));
