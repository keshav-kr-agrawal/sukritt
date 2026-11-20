/**
 * src/lib/emergency.js
 * 
 * Emergency and Crisis Support Contacts for the United Arab Emirates (UAE / Abu Dhabi).
 * 
 * IMPORTANT:
 * Every number is set as "TODO_VERIFY" below.
 * // verify against official UAE government / Abu Dhabi DoH sources before demo
 * All UI emergency panels render exclusively from this file.
 */

export const EMERGENCY_CONTACTS = [
    {
        label: 'UAE National Mental Health Support Line',
        // verify against official UAE government / Abu Dhabi DoH sources before demo
        number: 'TODO_VERIFY',
        note: 'Free, confidential mental wellbeing support helpline available daily.',
        category: 'mental_health',
    },
    {
        label: 'Abu Dhabi Health Authority (DoH / Estijaba)',
        // verify against official UAE government / Abu Dhabi DoH sources before demo
        number: 'TODO_VERIFY',
        note: 'Official healthcare helpline and mental health triage support.',
        category: 'mental_health',
    },
    {
        label: 'UAE Emergency Medical Services (Ambulance)',
        // verify against official UAE government / Abu Dhabi DoH sources before demo
        number: 'TODO_VERIFY',
        note: 'Immediate emergency medical and crisis response across the UAE.',
        category: 'emergency',
    },
    {
        label: 'UAE Police Emergency',
        // verify against official UAE government / Abu Dhabi DoH sources before demo
        number: 'TODO_VERIFY',
        note: 'Immediate public safety emergency dispatch.',
        category: 'emergency',
    },
];

export const EMERGENCY_GUIDANCE = {
    title: 'You Are Not Alone — Immediate Human Support Is Available',
    subtitle: 'If you or someone you know is going through a difficult time or having thoughts of self-harm, dedicated human professionals are ready to listen and help right now.',
    counselorNotice: 'Your campus counseling department has been notified so a qualified human counselor can connect with you.',
};
