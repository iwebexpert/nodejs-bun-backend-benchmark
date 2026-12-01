import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Principal, Role } from './types.js';

/**
 * Minimal HS256 JWT (RFC 7519) on top of node:crypto.
 *
 * Why not jose/jsonwebtoken: jose v6 uses async WebCrypto, which on Node.js runs
 * HMAC on the libuv thread pool while Bun executes it inline; that would turn the
 * crypto library into a hidden runtime variable. node:crypto HMAC is synchronous
 * and natively implemented on both runtimes, so every framework pays the same,
 * small, comparable price for authentication.
 */
const HEADER_SEGMENT = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
const ROLES: ReadonlySet<string> = new Set<Role>(['customer', 'admin']);
const CLOCK_SKEW_SECONDS = 60;

export interface TokenServiceOptions {
  secret: string;
  ttlSeconds: number;
  issuer: string;
  audience: string;
}

export class TokenService {
  readonly #options: TokenServiceOptions;

  constructor(options: TokenServiceOptions) {
    this.#options = options;
  }

  get ttlSeconds(): number {
    return this.#options.ttlSeconds;
  }

  sign(subject: { id: number; role: Role }, nowMs: number = Date.now()): string {
    const iat = Math.floor(nowMs / 1_000);
    const payload = {
      sub: String(subject.id),
      role: subject.role,
      iss: this.#options.issuer,
      aud: this.#options.audience,
      iat,
      exp: iat + this.#options.ttlSeconds,
    };
    const signingInput = `${HEADER_SEGMENT}.${Buffer.from(JSON.stringify(payload)).toString('base64url')}`;
    return `${signingInput}.${this.#hmac(signingInput).toString('base64url')}`;
  }

  /** Returns the principal for a valid token, or null for any malformed, forged or expired token. */
  verify(token: string, nowMs: number = Date.now()): Principal | null {
    const first = token.indexOf('.');
    const second = token.indexOf('.', first + 1);
    if (first < 1 || second < first + 2 || second === token.length - 1 || token.includes('.', second + 1)) {
      return null;
    }

    const header = decodeSegment(token.slice(0, first));
    if (header === null || header['alg'] !== 'HS256' || (header['typ'] !== undefined && header['typ'] !== 'JWT')) {
      return null;
    }

    const expected = this.#hmac(token.slice(0, second));
    const actual = Buffer.from(token.slice(second + 1), 'base64url');
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

    const claims = decodeSegment(token.slice(first + 1, second));
    if (claims === null) return null;
    const { sub, role, iss, aud, exp, iat } = claims;
    const now = Math.floor(nowMs / 1_000);
    if (
      typeof sub !== 'string' ||
      !/^[1-9]\d{0,8}$/.test(sub) ||
      typeof role !== 'string' ||
      !ROLES.has(role) ||
      iss !== this.#options.issuer ||
      aud !== this.#options.audience ||
      typeof exp !== 'number' ||
      exp <= now ||
      typeof iat !== 'number' ||
      iat > now + CLOCK_SKEW_SECONDS
    ) {
      return null;
    }
    return { userId: Number(sub), role: role as Role };
  }

  #hmac(input: string): Buffer {
    return createHmac('sha256', this.#options.secret).update(input).digest();
  }
}

function decodeSegment(segment: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
    return value !== null && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/**
 * Extracts the token from an Authorization header.
 * Returns undefined when the header is absent/empty and null when it is not a Bearer credential.
 */
export function extractBearerToken(header: string | null | undefined): string | null | undefined {
  if (header === undefined || header === null || header === '') return undefined;
  const match = /^Bearer +(\S+)$/i.exec(header);
  return match?.[1] ?? null;
}

/**
 * Benchmark-grade password check: HMAC-SHA256 with a per-user salt.
 * Real systems must use a slow KDF (argon2id/scrypt); a KDF is deliberately excluded
 * because its cost would dominate every login and only measure the crypto backend.
 */
export function hashPassword(password: string, salt: string): Buffer {
  return createHmac('sha256', salt).update(password).digest();
}

export function verifyPassword(password: string, salt: string, expectedHash: Buffer): boolean {
  const actual = hashPassword(password, salt);
  return actual.length === expectedHash.length && timingSafeEqual(actual, expectedHash);
}
