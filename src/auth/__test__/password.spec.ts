import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from '../password';

describe('password', () => {
  it('should verify a password against its own hash', async () => {
    const hash = await hashPassword('senha-correta-123');

    expect(hash.startsWith('scrypt$')).toBe(true);
    expect(await verifyPassword('senha-correta-123', hash)).toBe(true);
  });

  it('should reject a wrong password', async () => {
    const hash = await hashPassword('senha-correta-123');

    expect(await verifyPassword('senha-errada-123', hash)).toBe(false);
  });

  it('should generate different hashes for the same password', async () => {
    const [a, b] = await Promise.all([
      hashPassword('mesma-senha-123'),
      hashPassword('mesma-senha-123'),
    ]);

    expect(a).not.toBe(b);
  });

  it('should return false for a malformed hash', async () => {
    expect(await verifyPassword('qualquer', 'texto-sem-formato')).toBe(false);
    expect(await verifyPassword('qualquer', 'bcrypt$abc$def')).toBe(false);
  });
});
