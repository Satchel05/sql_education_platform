import { faker } from '@faker-js/faker';

interface Project {
  _id: string;
  name: string;
  budget: number;
  start_date: Date;
  end_date: Date;
}

const PROJECT_NAMES = [
  'Website Redesign',
  'Mobile App',
  'API Migration',
  'Data Pipeline',
  'Security Audit',
  'CRM Integration',
];

export function createProject(): Project {
  const start_date = faker.date.past({ years: 3 });
  return {
    _id: faker.string.uuid(),
    name: faker.helpers.arrayElement(PROJECT_NAMES),
    budget: faker.number.int({ min: 10000, max: 500000 }),
    start_date,
    end_date: faker.date.future({ years: 2, refDate: start_date }),
  };
}
