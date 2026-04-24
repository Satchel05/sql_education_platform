import { faker } from '@faker-js/faker';

const ROLES = [
  'Developer',
  'Designer',
  'Manager',
  'QA Engineer',
  'DevOps',
  'Analyst',
];

interface ProjectAssignment {
  _id: string;
  employee_id: number;
  project_id: number;
  role: string;
}

export function createProjectAssignment(): ProjectAssignment {
  return {
    _id: faker.string.uuid(),
    employee_id: faker.number.int({ min: 1, max: 50 }),
    project_id: faker.number.int({ min: 1, max: 20 }),
    role: faker.helpers.arrayElement(ROLES),
  };
}
