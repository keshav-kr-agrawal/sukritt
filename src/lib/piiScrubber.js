/**
 * PII (Personally Identifiable Information) Scrubber
 * 
 * Deterministically removes student/user names, USNs (University Seat Numbers),
 * emails, phone numbers (including UAE formats and international patterns),
 * and institute names from text before sending prompts to external AI APIs.
 * 
 * Adheres to Responsible AI data governance standards.
 */

// Common email regex
const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/gi;

// UAE and general phone number patterns:
// Examples: +971 50 123 4567, 050-123-4567, 0501234567, +91 9876543210, etc.
const PHONE_REGEX = /(?:\+?971[\s.-]?|00971[\s.-]?|0)(?:5[0124568]|2|3|4|6|7|9)[\s.-]?\d{3}[\s.-]?\d{4}\b|\+?\d{1,3}[\s.-]?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}\b/g;

// Academic USN / Student ID patterns (e.g. 1BI21CS001, 4NI19IS045, STU12345, etc.)
// Excludes already redacted tokens like [STUDENT ID REDACTED]
const USN_REGEX = /\b\d[A-Z]{2}\d{2}[A-Z]{2}\d{3}\b|\bSTU\d{4,8}\b|\b(?:student\s*id|roll\s*no|usn)[:#\s]+[A-Za-z0-9-]{4,12}\b/gi;

// Conversational introduction patterns (e.g. "My name is John Doe", "I am Alice", "I'm Bob")
const INTRO_NAME_REGEX = /\b(?:my name is|i am|i'm|call me)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/gi;

/**
 * Escapes regex special characters in a string
 */
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Scrubs PII from user text.
 * 
 * @param {string} text - Raw input message from the user
 * @param {Object} context - Optional known user context to scrub explicitly
 * @param {string} [context.name] - User's full or first name
 * @param {string} [context.usn] - User's USN or student identifier
 * @param {string} [context.instituteName] - User's institute or university name
 * @param {string} [context.email] - User's known email address
 * @param {string} [context.phone] - User's known phone number
 * @returns {{ scrubbedText: string, hasScrubbed: boolean, scrubbedFields: string[] }}
 */
export function scrubPII(text, context = {}) {
    if (!text || typeof text !== 'string') {
        return { scrubbedText: '', hasScrubbed: false, scrubbedFields: [] };
    }

    let scrubbed = text;
    const scrubbedFields = [];

    // 1. Scrub explicit known context fields first
    if (context.email && context.email.trim()) {
        const emailPattern = new RegExp(escapeRegExp(context.email.trim()), 'gi');
        if (emailPattern.test(scrubbed)) {
            scrubbed = scrubbed.replace(emailPattern, '[EMAIL REDACTED]');
            scrubbedFields.push('context_email');
        }
    }

    if (context.phone && context.phone.trim()) {
        const phonePattern = new RegExp(escapeRegExp(context.phone.trim()), 'gi');
        if (phonePattern.test(scrubbed)) {
            scrubbed = scrubbed.replace(phonePattern, '[PHONE REDACTED]');
            scrubbedFields.push('context_phone');
        }
    }

    if (context.usn && context.usn.trim()) {
        const usnPattern = new RegExp(escapeRegExp(context.usn.trim()), 'gi');
        if (usnPattern.test(scrubbed)) {
            scrubbed = scrubbed.replace(usnPattern, '[STUDENT ID REDACTED]');
            scrubbedFields.push('context_usn');
        }
    }

    if (context.name && context.name.trim().length > 1) {
        // Scrub full name
        const namePattern = new RegExp(`\\b${escapeRegExp(context.name.trim())}\\b`, 'gi');
        if (namePattern.test(scrubbed)) {
            scrubbed = scrubbed.replace(namePattern, '[NAME REDACTED]');
            scrubbedFields.push('context_name');
        }

        // Also scrub individual words if name contains multiple parts (e.g. "John Doe" -> "John", "Doe")
        const parts = context.name.trim().split(/\s+/).filter(p => p.length > 2);
        for (const part of parts) {
            const partPattern = new RegExp(`\\b${escapeRegExp(part)}\\b`, 'gi');
            if (partPattern.test(scrubbed)) {
                scrubbed = scrubbed.replace(partPattern, '[NAME REDACTED]');
                if (!scrubbedFields.includes('context_name_part')) {
                    scrubbedFields.push('context_name_part');
                }
            }
        }
    }

    if (context.instituteName && context.instituteName.trim().length > 2) {
        const instPattern = new RegExp(`\\b${escapeRegExp(context.instituteName.trim())}\\b`, 'gi');
        if (instPattern.test(scrubbed)) {
            scrubbed = scrubbed.replace(instPattern, '[INSTITUTE REDACTED]');
            scrubbedFields.push('context_institute');
        }
    }

    // 2. Pattern-based scrubbing for emails
    if (EMAIL_REGEX.test(scrubbed)) {
        scrubbed = scrubbed.replace(EMAIL_REGEX, '[EMAIL REDACTED]');
        scrubbedFields.push('email');
    }

    // 3. Pattern-based scrubbing for USNs / Student IDs
    if (USN_REGEX.test(scrubbed)) {
        scrubbed = scrubbed.replace(USN_REGEX, '[STUDENT ID REDACTED]');
        scrubbedFields.push('usn');
    }

    // 4. Pattern-based scrubbing for phone numbers
    if (PHONE_REGEX.test(scrubbed)) {
        scrubbed = scrubbed.replace(PHONE_REGEX, '[PHONE REDACTED]');
        scrubbedFields.push('phone');
    }

    // 5. Conversational name introduction scrubbing ("I am John", "my name is Mary")
    scrubbed = scrubbed.replace(INTRO_NAME_REGEX, (match, capturedName) => {
        scrubbedFields.push('conversational_name');
        return match.replace(capturedName, '[NAME REDACTED]');
    });

    return {
        scrubbedText: scrubbed,
        hasScrubbed: scrubbedFields.length > 0,
        scrubbedFields
    };
}
