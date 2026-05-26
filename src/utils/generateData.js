import { faker } from '@faker-js/faker';

const DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Sales',
  'Finance',
  'Human Resources',
  'Operations',
  'Legal',
  'Customer Success',
];

const STATUSES = ['Active', 'On Leave', 'Remote', 'Contract', 'Inactive'];

/**
 * Generates a single employee record.
 * @param {number} id
 */
export function generateRow(id) {
  return {
    id,
    name: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    department: faker.helpers.arrayElement(DEPARTMENTS),
    salary: faker.number.int({ min: 45000, max: 220000 }),
    quantity: faker.number.int({ min: 1, max: 500 }),
    status: faker.helpers.arrayElement(STATUSES),
  };
}

/**
 * Generates mock dataset (10,000+ rows). Single seed for reproducible bulk data.
 * @param {number} count
 */
export function generateDataset(count = 10000) {
  faker.seed(20240525);
  return Array.from({ length: count }, (_, index) => generateRow(index + 1));
}
