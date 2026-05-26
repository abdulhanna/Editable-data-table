import { generateDataset } from '../utils/generateData';

/** In-memory store simulating a backend database */
let employeeStore = null;

const DEFAULT_DELAY_MS = 1200;

/**
 * Mock REST API — GET /api/employees
 * Simulates network latency and returns paginated-capable payload.
 *
 * @param {{ count?: number, delayMs?: number }} options
 * @returns {Promise<{ success: boolean, data: Object[], total: number, message?: string }>}
 */
export async function fetchEmployees(options = {}) {
  const { count = 10000, delayMs = DEFAULT_DELAY_MS } = options;

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        if (!employeeStore || employeeStore.length !== count) {
          employeeStore = generateDataset(count);
        }

        resolve({
          success: true,
          data: employeeStore,
          total: employeeStore.length,
        });
      } catch (err) {
        reject(err);
      }
    }, delayMs);
  });
}

/**
 * Mock REST API — PUT /api/employees (bulk replace after save/undo)
 * @param {Object[]} rows
 */
export function syncEmployeeStore(rows) {
  employeeStore = rows;
}

/**
 * Reset store (useful for reload / tests)
 */
export function resetEmployeeStore() {
  employeeStore = null;
}
