import { Pool } from 'pg';
import { createRandomUser } from './faker-types/department';
import * as dotenv from 'dotenv';
import { createEmployee } from './faker-types/employee';
import { createProject } from './faker-types/projects';
import { createProjectAssignment } from './faker-types/projectAssignments';
import { faker } from '@faker-js/faker';
dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    for (let i = 0; i < 20; i += 1) {
      const project = createProject();
      await client.query(
        `INSERT INTO projects (name, budget, start_date, end_date) VALUES ($1, $2, $3, $4)`,
        [project.name, project.budget, project.start_date, project.end_date],
      );
    }

    const projectIds = (await client.query('SELECT id FROM projects')).rows.map(
      (r) => r.id,
    );

    for (let i = 0; i < 10; i += 1) {
      const department = createRandomUser();
      const dept = await client.query(
        `INSERT INTO departments (name) VALUES ($1) RETURNING id`,
        [department.name],
      );

      for (let j = 0; j < 5; j += 1) {
        const employee = createEmployee();
        const emp = await client.query(
          `INSERT INTO employees (first_name, last_name, email, department_id, manager_id, salary, hire_date) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
          [
            employee.first_name,
            employee.last_name,
            employee.email,
            dept.rows[0].id,
            null,
            employee.salary,
            employee.hire_date,
          ],
        );

        const assignment = createProjectAssignment();
        await client.query(
          `INSERT INTO project_assignments (employee_id, project_id, role) VALUES ($1, $2, $3)`,
          [
            emp.rows[0].id,
            faker.helpers.arrayElement(projectIds),
            assignment.role,
          ],
        );
      }
    }

    const employeeIds = (
      await client.query('SELECT id FROM employees')
    ).rows.map((r) => r.id);

    for (const id of employeeIds) {
      if (Math.random() > 0.3) {
        // 70% get a manager
        const managerId = faker.helpers.arrayElement(
          employeeIds.filter((e) => e !== id),
        );
        await client.query(
          `UPDATE employees SET manager_id = $1 WHERE id = $2`,
          [managerId, id],
        );
      }
    }

    await client.query('COMMIT');
  } catch (err) {
    console.error('Seed failed:', err);
    await client.query('ROLLBACK');
  } finally {
    client.release();
    pool.end();
  }
}

seed();
