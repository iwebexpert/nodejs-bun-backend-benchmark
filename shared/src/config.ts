/** Contract-level constants. Every implementation MUST use these values. */
export const API = {
  currency: 'EUR',
  /** Maximum accepted JSON request body size. Larger bodies are rejected with 413. */
  bodyLimitBytes: 65_536,
  tokenTtlSeconds: 3_600,
  jwtIssuer: 'order-lab',
  jwtAudience: 'order-lab-api',
  authRealm: 'order-lab',
  /** Ring-buffer capacity for orders created at runtime (keeps memory and response sizes stationary under load). */
  createdOrdersCapacity: 2_000,
} as const;

export const DEFAULT_JWT_SECRET = 'order-lab-benchmark-secret-do-not-use-in-production';

export const DATASET = {
  seed: 20_261_130,
  products: 2_000,
  customers: 100,
  seededOrders: 2_000,
} as const;

/** Benchmark-only credentials. All seeded customers share one password, the admin has another. */
export const SEED_PASSWORDS = {
  customer: 'customer-pass',
  admin: 'admin-pass',
} as const;
