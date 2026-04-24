import { faker } from '@faker-js/faker';

interface Department {
  _id: string;
  name: string;
}

const DEPARTMENT_NAMES = [
  'Engineering',
  'Marketing',
  'Sales',
  'Finance',
  'HR',
  'Legal',
  'Operations',
  'Product',
];

export function createRandomUser(): Department {
  return {
    _id: faker.string.uuid(),
    name: faker.helpers.arrayElement(DEPARTMENT_NAMES),
  };
}
