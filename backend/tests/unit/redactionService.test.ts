import { containsPII, redactPII, redactPIIFromObject } from '../../src/services/redactionService';

describe('redactionService', () => {
    test('redactPII redacts common PII patterns', () => {
        const input = 'email test@example.com cc 4111 1111 1111 1111 phone +90 555 555 55 55 tc 12345678901';
        const redacted = redactPII(input);
        expect(redacted).not.toContain('test@example.com');
        expect(redacted).not.toContain('4111 1111 1111 1111');
        expect(redacted).not.toContain('+90 555 555 55 55');
        expect(redacted).not.toContain('12345678901');
        expect(redacted).toContain('***REDACTED***');
    });

    test('redactPIIFromObject redacts nested objects and password-like fields', () => {
        const input = {
            email: 'test@example.com',
            password: 'super-secret',
            nested: {
                note: 'card 4111-1111-1111-1111',
                passphrase: 'also-secret',
                inner: { phone: '+90 555 555 55 55' }
            }
        };

        const redacted = redactPIIFromObject(input);
        expect(redacted.email).toBe('***REDACTED***');
        expect(redacted.password).toBe('***REDACTED***');
        expect((redacted.nested as any).note).toBe('card ***REDACTED***');
        expect((redacted.nested as any).passphrase).toBe('***REDACTED***');
        expect((redacted.nested as any).inner.phone).toBe('***REDACTED***');
    });

    test('containsPII returns consistent results across calls (non-stateful regex)', () => {
        const value = 'test@example.com';
        expect(containsPII(value)).toBe(true);
        expect(containsPII(value)).toBe(true);
    });
});
