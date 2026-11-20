/**
 * src/data/sampleServices.js
 * 
 * SIMULATED / SYNTHETIC DATA NOTICE:
 * All services and clinical entities listed in this directory are fictional,
 * created solely for prototype demonstration and hackathon simulation.
 * No real telephone numbers, personal contact credentials, or operational facilities are claimed.
 */

export const IS_SAMPLE_DATA = true;
export const DIRECTORY_BADGE = 'Sample directory (demo)';

export const SAMPLE_SERVICES = [
    {
        id: 'srv_crisis_01',
        name: 'Campus Emergency Crisis Triage Suite',
        type: 'campus',
        tiers: [0],
        languages: ['Arabic', 'English'],
        genderOfClinicianOptions: ['Female', 'Male', 'Any'],
        modality: 'in-person',
        area: 'Campus Health Pavilion (Ground Floor)',
        costBand: 'Free (Emergency Covered)',
        typicalWaitDays: 0,
        eligibilityNotes: 'Immediate walk-in or counselor escort for students and staff with acute distress or self-harm risks.',
        isSimulated: true
    },
    {
        id: 'srv_crisis_02',
        name: 'Abu Dhabi Rapid Psychiatric Mobile Outreach',
        type: 'specialist',
        tiers: [0, 5],
        languages: ['Arabic', 'English'],
        genderOfClinicianOptions: ['Any'],
        modality: 'in-person',
        area: 'Emirate-wide On-Call Dispatch',
        costBand: 'Public Emergency Care',
        typicalWaitDays: 0,
        eligibilityNotes: 'Urgent on-site mobile clinical triage coordinated with campus safety officers.',
        isSimulated: true
    },
    {
        id: 'srv_selfhelp_01',
        name: 'Sukrit Digital Mindfulness & Sleep Regulation Suite',
        type: 'selfhelp',
        tiers: [1, 2],
        languages: ['Arabic', 'English'],
        genderOfClinicianOptions: ['N/A (Digital)'],
        modality: 'tele',
        area: 'Digital / Abu Dhabi Emirate',
        costBand: 'Free (Included in Portal)',
        typicalWaitDays: 0,
        eligibilityNotes: 'Self-guided interactive CBT exercises, sleep rhythms, and micro-meditations.',
        isSimulated: true
    },
    {
        id: 'srv_selfhelp_02',
        name: 'Al Reem Student Psychoeducation Modules',
        type: 'selfhelp',
        tiers: [1],
        languages: ['Arabic', 'English'],
        genderOfClinicianOptions: ['N/A (Digital)'],
        modality: 'tele',
        area: 'Al Reem Island Digital Access',
        costBand: 'Free',
        typicalWaitDays: 0,
        eligibilityNotes: 'Academic burnout prevention, study stress management, and exam anxiety toolkits.',
        isSimulated: true
    },
    {
        id: 'srv_community_01',
        name: 'Abu Dhabi Youth Wellbeing & Peer Circles',
        type: 'community',
        tiers: [1, 2],
        languages: ['Arabic', 'English'],
        genderOfClinicianOptions: ['Female', 'Male', 'Any'],
        modality: 'in-person',
        area: 'Al Maryah Community Center',
        costBand: 'Free',
        typicalWaitDays: 3,
        eligibilityNotes: 'Weekly facilitator-led group circles fostering social connection, resilience, and peer empathy.',
        isSimulated: true
    },
    {
        id: 'srv_community_02',
        name: 'Corniche Mindfulness & Stress-Relief Collective',
        type: 'community',
        tiers: [2],
        languages: ['Arabic', 'English', 'Hindi'],
        genderOfClinicianOptions: ['Any'],
        modality: 'in-person',
        area: 'Corniche Promenade Pavilion',
        costBand: 'Free',
        typicalWaitDays: 4,
        eligibilityNotes: 'Outdoor somatic grounding, mindful movement, and community support groups.',
        isSimulated: true
    },
    {
        id: 'srv_campus_01',
        name: 'Campus Counseling Department (1-on-1 Consultations)',
        type: 'campus',
        tiers: [2, 3],
        languages: ['Arabic', 'English'],
        genderOfClinicianOptions: ['Female', 'Male', 'Any'],
        modality: 'in-person',
        area: 'University Wellness Wing, Suite 204',
        costBand: 'Free for Enrolled Students',
        typicalWaitDays: 2,
        eligibilityNotes: 'Confidential clinical sessions with university licensed counselors and psychologists.',
        isSimulated: true
    },
    {
        id: 'srv_campus_02',
        name: 'Staff & Faculty Wellness Consultation Office',
        type: 'campus',
        tiers: [2, 3],
        languages: ['Arabic', 'English'],
        genderOfClinicianOptions: ['Female', 'Male', 'Any'],
        modality: 'in-person',
        area: 'Faculty Pavilion, 3rd Floor',
        costBand: 'Covered by Institutional Staff Program',
        typicalWaitDays: 3,
        eligibilityNotes: 'Confidential counseling dedicated exclusively to teachers and school personnel navigating workload fatigue.',
        isSimulated: true
    },
    {
        id: 'srv_tele_01',
        name: 'Emirates Tele-Mental Health Network',
        type: 'tele',
        tiers: [3, 4],
        languages: ['Arabic', 'English', 'Urdu'],
        genderOfClinicianOptions: ['Female', 'Male'],
        modality: 'tele',
        area: 'Digital Video Clinic (Abu Dhabi)',
        costBand: 'Institutional Subsidy / Low Co-pay',
        typicalWaitDays: 2,
        eligibilityNotes: 'Confidential remote video consultations with UAE-licensed clinical psychologists.',
        isSimulated: true
    },
    {
        id: 'srv_primary_01',
        name: 'Al Khalidiya Integrated Family Wellbeing Clinic',
        type: 'primary',
        tiers: [3, 4],
        languages: ['Arabic', 'English'],
        genderOfClinicianOptions: ['Female', 'Male'],
        modality: 'in-person',
        area: 'Al Khalidiya Medical District',
        costBand: 'Insurance / Thiqa Approved',
        typicalWaitDays: 5,
        eligibilityNotes: 'Primary medical care screening alongside outpatient psychotherapy and lifestyle medicine.',
        isSimulated: true
    },
    {
        id: 'srv_primary_02',
        name: 'Zayed City Outpatient Behavioral Health Wing',
        type: 'primary',
        tiers: [3, 4],
        languages: ['Arabic', 'English', 'Hindi'],
        genderOfClinicianOptions: ['Female', 'Male'],
        modality: 'in-person',
        area: 'Zayed City Healthcare Quarter',
        costBand: 'Insurance / Thiqa Approved',
        typicalWaitDays: 4,
        eligibilityNotes: 'Structured Cognitive Behavioral Therapy (CBT) programs for persistent moderate mood and anxiety.',
        isSimulated: true
    },
    {
        id: 'srv_tele_02',
        name: 'Noor Virtual Psychotherapy Practice',
        type: 'tele',
        tiers: [4],
        languages: ['Arabic', 'English'],
        genderOfClinicianOptions: ['Female', 'Male'],
        modality: 'tele',
        area: 'Virtual Telehealth (DoH Certified)',
        costBand: 'Moderate Co-pay / Direct Billing',
        typicalWaitDays: 3,
        eligibilityNotes: 'Individualized evidence-based psychotherapy protocols for persistent moderate-to-severe symptoms.',
        isSimulated: true
    },
    {
        id: 'srv_specialist_01',
        name: 'Abu Dhabi Neuropsychiatric & Clinical Psychology Institute',
        type: 'specialist',
        tiers: [4, 5],
        languages: ['Arabic', 'English'],
        genderOfClinicianOptions: ['Female', 'Male'],
        modality: 'in-person',
        area: 'Al Bateen Specialized Center',
        costBand: 'Specialist Insurance / Medical Referral',
        typicalWaitDays: 6,
        eligibilityNotes: 'Advanced clinical psychiatric assessments, psychodiagnostics, and specialized psychiatric oversight.',
        isSimulated: true
    },
    {
        id: 'srv_specialist_02',
        name: 'Capital Advanced Outpatient Psychology Center',
        type: 'specialist',
        tiers: [5],
        languages: ['Arabic', 'English', 'Hindi'],
        genderOfClinicianOptions: ['Female', 'Male'],
        modality: 'in-person',
        area: 'Al Danah Medical Center',
        costBand: 'Specialist Referral Required',
        typicalWaitDays: 5,
        eligibilityNotes: 'Multidisciplinary treatment for severe clinical conditions, treatment resistance, or complex dual presentations.',
        isSimulated: true
    }
];

/**
 * Filter services by tier and optional language/modality preferences.
 */
export function getServicesForTier(tierNumber, filters = {}) {
    let list = SAMPLE_SERVICES.filter(s => s.tiers.includes(tierNumber));

    if (filters.modality && filters.modality !== 'all') {
        list = list.filter(s => s.modality === filters.modality);
    }

    if (filters.language && filters.language !== 'any' && filters.language !== 'Prefer not to say') {
        list = list.filter(s => s.languages.includes(filters.language));
    }

    if (filters.genderPreference && filters.genderPreference !== 'No preference' && filters.genderPreference !== 'any') {
        const targetGender = filters.genderPreference.includes('Female') ? 'Female' : filters.genderPreference.includes('Male') ? 'Male' : null;
        if (targetGender) {
            list = list.filter(s => 
                (s.genderOfClinicianOptions && s.genderOfClinicianOptions.includes(targetGender)) ||
                (s.genderOfClinicianOptions && s.genderOfClinicianOptions.includes('Any'))
            );
        }
    }

    return list;
}
