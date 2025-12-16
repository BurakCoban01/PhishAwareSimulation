import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a unique tracking token
 */
export function generateToken(): string {
    return uuidv4();
}

/**
 * Generate a short token for URLs
 */
export function generateShortToken(): string {
    return uuidv4().split('-')[0];
}

/**
 * Validate token format
 */
export function isValidToken(token: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(token);
}
