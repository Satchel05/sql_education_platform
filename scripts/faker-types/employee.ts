import { faker } from '@faker-js/faker';

interface Employee {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  department_id: number;
  manager_id: number;
  salary: number;
  hire_date: Date;
}

export function createEmployee(): Employee {
  return {
    _id: faker.string.uuid(),
    first_name: faker.person.firstName(),
    last_name: faker.person.lastName(),
    email: faker.internet.email(),
    department_id: faker.number.int({ min: 1, max: 10 }),
    manager_id: faker.number.int({ min: 1, max: 10 }),
    salary: faker.number.int({ min: 40000, max: 200000 }),
    hire_date: faker.date.past({ years: 10 }),
  };
}
