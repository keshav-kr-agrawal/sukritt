/**
 * src/lib/retention.js
 * 
 * Institutional Data Retention Policy Constants.
 * In compliance with Abu Dhabi Department of Health (DoH) guidelines
 * and Responsible AI data minimization governance.
 */

export const RETENTION_POLICIES = {
    // Standardized clinical screening questionnaires are retained for 12 months to support longitudinal trends
    ASSESSMENTS: {
        days: 365,
        label: '12 Months',
        description: 'Longitudinal clinical screening assessments (PHQ-9, GAD-7, WHO-5) to track wellbeing trends over an academic year.'
    },
    // Peer/Counselor chat messages are retained for 7 days before automated cleanup
    CHAT_SESSIONS: {
        days: 7,
        label: '7 Days',
        description: 'Temporary encrypted session dialogues. Ephemeral by design to protect privacy.'
    },
    // Institutional security & access audit logs are retained for 180 days
    AUDIT_LOGS: {
        days: 180,
        label: '180 Days (6 Months)',
        description: 'Immutable regulatory and access logs tracking data governance compliance.'
    },
    // AI companion prompts are never stored
    AI_CONVERSATIONS: {
        days: 0,
        label: '0 Days (Ephemeral)',
        description: 'AI companion messages are strictly ephemeral. Zero conversational text is stored in databases.'
    }
};

/**
 * Returns a plain-language summary of data retention policies for consent notices.
 */
export function getRetentionPolicySummary() {
    return [
        {
            category: 'Screening Questionnaires',
            duration: RETENTION_POLICIES.ASSESSMENTS.label,
            detail: RETENTION_POLICIES.ASSESSMENTS.description
        },
        {
            category: 'Counselor Chat Transcripts',
            duration: RETENTION_POLICIES.CHAT_SESSIONS.label,
            detail: RETENTION_POLICIES.CHAT_SESSIONS.description
        },
        {
            category: 'Security Audit Records',
            duration: RETENTION_POLICIES.AUDIT_LOGS.label,
            detail: RETENTION_POLICIES.AUDIT_LOGS.description
        },
        {
            category: 'AI Assistant Prompts',
            duration: RETENTION_POLICIES.AI_CONVERSATIONS.label,
            detail: RETENTION_POLICIES.AI_CONVERSATIONS.description
        }
    ];
}
