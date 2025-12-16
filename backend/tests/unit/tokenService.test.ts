import { generateShortToken, generateToken, isValidToken } from '../../src/services/tokenService';

describe('tokenService', () => {
    test('generateToken returns a valid UUID v4', () => {
        const token = generateToken();
        expect(isValidToken(token)).toBe(true);
    });

    test('generateShortToken returns the first UUID segment', () => {
        const shortToken = generateShortToken();
        expect(shortToken).toMatch(/^[0-9a-f]{8}$/i);
    });

    test('isValidToken rejects invalid tokens', () => {
        expect(isValidToken('not-a-uuid')).toBe(false);
        expect(isValidToken('12345678-1234-1234-1234-123456789012')).toBe(false);
    });
});

