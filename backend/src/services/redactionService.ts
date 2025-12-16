/**
 * PII Redaction Utility
 * Redacts sensitive information from user inputs
 */

// Patterns for sensitive data
const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const CREDIT_CARD_PATTERN = /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g;
const PHONE_PATTERN = /\b(\+?90)?[-\s]?\d{3}[-\s]?\d{3}[-\s]?\d{2}[-\s]?\d{2}\b/g;
const TC_KIMLIK_PATTERN = /\b[1-9]\d{10}\b/g;
const PASSWORD_FIELDS = ['password', 'parola', 'sifre', 'şifre', 'pwd', 'pass'];

const REDACTED = '***REDACTED***';

function testPattern(pattern: RegExp, input: string): boolean {
    const flags = pattern.flags.replace('g', '');
    return new RegExp(pattern.source, flags).test(input);
}

/**
 * Redact PII from a string
 */
export function redactPII(input: string): string {
    let result = input;

    // Redact emails
    result = result.replace(EMAIL_PATTERN, REDACTED);

    // Redact credit card numbers
    result = result.replace(CREDIT_CARD_PATTERN, REDACTED);

    // Redact phone numbers
    result = result.replace(PHONE_PATTERN, REDACTED);

    // Redact TC Kimlik numbers
    result = result.replace(TC_KIMLIK_PATTERN, REDACTED);

    return result;
}

/**
 * Redact PII from an object
 */
export function redactPIIFromObject(obj: Record<string, unknown>): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(obj)) {
        const lowerKey = key.toLowerCase();

        // Fully redact password fields
        if (PASSWORD_FIELDS.some(field => lowerKey.includes(field))) {
            result[key] = REDACTED;
            continue;
        }

        if (typeof value === 'string') {
            result[key] = redactPII(value);
        } else if (typeof value === 'object' && value !== null) {
            result[key] = redactPIIFromObject(value as Record<string, unknown>);
        } else {
            result[key] = value;
        }
    }

    return result;
}

/**
 * Check if a string contains potential PII
 */
export function containsPII(input: string): boolean {
    return testPattern(EMAIL_PATTERN, input) ||
        testPattern(CREDIT_CARD_PATTERN, input) ||
        testPattern(PHONE_PATTERN, input) ||
        testPattern(TC_KIMLIK_PATTERN, input);
}
