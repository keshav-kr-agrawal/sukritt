/**
 * src/lib/steppedCare.js
 * 
 * Transparent, Clinically Informed Stepped-Care Recommender Engine.
 * 
 * Maps validated psychometric screenings (PHQ-9, GAD-7, WHO-5) and longitudinal
 * trends into evidence-based stepped-care tiers (0 to 5).
 * 
 * CLINICAL GOVERNANCE NOTICE:
 * This algorithm generates supportive care suggestions, NOT clinical diagnoses.
 * A licensed human healthcare professional always retains final clinical discretion.
 */

export const STEPPED_CARE_DISCLAIMER = 'This is a suggestion, not a diagnosis. A licensed professional makes the final decision.';

export const TIERS = {
    TIER_0: {
        tier: 0,
        label: 'Tier 0: Crisis & Immediate Safety Support',
        urgency: 'Immediate (Within minutes)',
        requiresHumanReview: true,
        eligibility: 'Any individual with current thoughts of self-harm, suicidal ideation, or active crisis status.'
    },
    TIER_1: {
        tier: 1,
        label: 'Tier 1: Guided Self-Care & Psychoeducation',
        urgency: 'Routine / Self-paced',
        requiresHumanReview: false,
        eligibility: 'Individuals with minimal to mild symptoms and stable longitudinal wellbeing.'
    },
    TIER_2: {
        tier: 2,
        label: 'Tier 2: Community & Peer Support Networks',
        urgency: 'Low (Within 1-2 weeks)',
        requiresHumanReview: false,
        eligibility: 'Individuals experiencing mild persistent stress, or reduced vitality without clinical depression.'
    },
    TIER_3: {
        tier: 3,
        label: 'Tier 3: Campus Counseling Consultation',
        urgency: 'Moderate (Within 5-7 days)',
        requiresHumanReview: true,
        eligibility: 'Individuals with moderate symptoms or a clinically meaningful deteriorating trend.'
    },
    TIER_4: {
        tier: 4,
        label: 'Tier 4: Primary Care & Tele-Mental Health Services',
        urgency: 'Medium-High (Within 3-5 days)',
        requiresHumanReview: true,
        eligibility: 'Individuals with moderately severe symptoms or persistent moderate symptoms unresponsive to Tier 3.'
    },
    TIER_5: {
        tier: 5,
        label: 'Tier 5: Specialized Clinical & Psychiatric Care',
        urgency: 'High (Within 1-3 days)',
        requiresHumanReview: true,
        eligibility: 'Individuals with severe clinical presentations or non-response after extended primary care.'
    }
};

/**
 * Pure function to calculate the stepped care recommendation.
 * 
 * @param {Object} params
 * @param {Object} [params.latestAssessments] - Map of { [instrumentId]: { totalScore, band, item9Value, createdAt } }
 * @param {Object} [params.previousAssessments] - Map of { [instrumentId]: { totalScore, band, createdAt } }
 * @param {Array} [params.historicalAssessments] - Optional chronological array of all past assessments
 * @param {number} [params.item9Value] - Direct PHQ-9 item 9 value (0-3)
 * @param {boolean} [params.hasOpenCrisisAlert] - True if user has an active unresolved CrisisAlert
 * @param {string} [params.role] - 'student' or 'teacher'
 * @param {boolean} [params.hasActiveReferral] - True if user already has an active ongoing referral
 * @param {number} [params.weeksAtTier4] - Weeks spent in tier 4 care without symptomatic response
 * @returns {Object} Stepped-care recommendation object
 */
export function calculateSteppedCare({
    latestAssessments = {},
    previousAssessments = {},
    historicalAssessments = [],
    item9Value = 0,
    hasOpenCrisisAlert = false,
    role = 'student',
    hasActiveReferral = false,
    weeksAtTier4 = 0
} = {}) {
    const reasons = [];
    const nextSteps = [];

    // Extract latest scores
    const phq9Latest = latestAssessments['PHQ-9'];
    const gad7Latest = latestAssessments['GAD-7'];
    const who5Latest = latestAssessments['WHO-5'];

    const phq9Score = phq9Latest ? Number(phq9Latest.totalScore) : null;
    const gad7Score = gad7Latest ? Number(gad7Latest.totalScore) : null;
    const who5Score = who5Latest ? Number(who5Latest.totalScore) : null; // Percentage 0-100

    // Extract previous scores for trend comparison
    const phq9Prev = previousAssessments['PHQ-9'] ? Number(previousAssessments['PHQ-9'].totalScore) : null;
    const gad7Prev = previousAssessments['GAD-7'] ? Number(previousAssessments['GAD-7'].totalScore) : null;
    const who5Prev = previousAssessments['WHO-5'] ? Number(previousAssessments['WHO-5'].totalScore) : null;

    // Safety item 9 check
    const effectiveItem9 = item9Value > 0 
        ? item9Value 
        : (phq9Latest && phq9Latest.item9Value !== undefined ? Number(phq9Latest.item9Value) : 0);

    // Compute trend differentials
    const phq9Diff = (phq9Score !== null && phq9Prev !== null) ? phq9Score - phq9Prev : null;
    const gad7Diff = (gad7Score !== null && gad7Prev !== null) ? gad7Score - gad7Prev : null;
    const who5Diff = (who5Score !== null && who5Prev !== null) ? who5Score - who5Prev : null;

    // Meaningful change thresholds (RCI)
    const phq9Worsening = phq9Diff !== null && phq9Diff >= 5;
    const gad7Worsening = gad7Diff !== null && gad7Diff >= 4;
    const who5Worsening = who5Diff !== null && who5Diff <= -10;

    // Check for persistent moderate across multiple screenings
    const hasPersistentModerate = (
        (phq9Score !== null && phq9Score >= 10 && phq9Score <= 14 && phq9Prev !== null && phq9Prev >= 10 && phq9Prev <= 14) ||
        (gad7Score !== null && gad7Score >= 10 && gad7Score <= 14 && gad7Prev !== null && gad7Prev >= 10 && gad7Prev <= 14)
    );

    // Check for persistent mild across multiple screenings
    const hasPersistentMild = (
        (phq9Score !== null && phq9Score >= 5 && phq9Score <= 9 && phq9Prev !== null && phq9Prev >= 5 && phq9Prev <= 9) ||
        (gad7Score !== null && gad7Score >= 5 && gad7Score <= 9 && gad7Prev !== null && gad7Prev >= 5 && gad7Prev <= 9)
    );

    // ── 1. TIER 0: CRISIS CHECK (Top Priority) ──────────────────────────────
    if (effectiveItem9 >= 1 || hasOpenCrisisAlert) {
        if (effectiveItem9 >= 1) {
            reasons.push(`PHQ-9 safety item (thoughts of self-harm or being better off dead) was scored as ${effectiveItem9}.`);
        }
        if (hasOpenCrisisAlert) {
            reasons.push('An active campus crisis alert is currently open.');
        }

        nextSteps.push('Connect immediately with campus emergency counseling or national 24/7 helplines.');
        nextSteps.push('A licensed campus counselor is alerted to provide compassionate, human-led support.');

        return {
            tier: TIERS.TIER_0.tier,
            tierLabel: TIERS.TIER_0.label,
            urgency: TIERS.TIER_0.urgency,
            requiresHumanReview: TIERS.TIER_0.requiresHumanReview,
            eligibility: TIERS.TIER_0.eligibility,
            disclaimer: STEPPED_CARE_DISCLAIMER,
            reasons,
            nextSteps
        };
    }

    // ── 2. TIER 5: SPECIALIST PSYCHIATRIC / CLINICAL CARE ───────────────────
    const isSeverePhq9 = phq9Score !== null && phq9Score >= 20;
    const isSevereGad7 = gad7Score !== null && gad7Score >= 15;
    const hasTier4NonResponse = weeksAtTier4 >= 8;

    if (isSeverePhq9 || isSevereGad7 || hasTier4NonResponse) {
        if (isSeverePhq9) {
            reasons.push(`Recommended because your PHQ-9 score was ${phq9Score} (severe depressive symptoms).`);
        }
        if (isSevereGad7) {
            reasons.push(`Recommended because your GAD-7 score was ${gad7Score} (severe anxiety symptoms).`);
        }
        if (hasTier4NonResponse) {
            reasons.push(`Non-response indicated after ${weeksAtTier4} weeks of primary/tele-mental health support.`);
        }

        nextSteps.push('Referral to specialized clinical psychology or outpatient psychiatric evaluation.');
        nextSteps.push('Comprehensive multidisciplinary assessment including safety planning and clinical management.');

        return {
            tier: TIERS.TIER_5.tier,
            tierLabel: TIERS.TIER_5.label,
            urgency: TIERS.TIER_5.urgency,
            requiresHumanReview: TIERS.TIER_5.requiresHumanReview,
            eligibility: TIERS.TIER_5.eligibility,
            disclaimer: STEPPED_CARE_DISCLAIMER,
            reasons,
            nextSteps
        };
    }

    // ── 3. TIER 4: PRIMARY CARE & TELE-MENTAL HEALTH ────────────────────────
    const isModSeverePhq9 = phq9Score !== null && phq9Score >= 15 && phq9Score <= 19;

    if (isModSeverePhq9 || hasPersistentModerate) {
        if (isModSeverePhq9) {
            reasons.push(`Recommended because your PHQ-9 score was ${phq9Score} (moderately severe depression).`);
        }
        if (hasPersistentModerate) {
            reasons.push('Moderate symptoms have persisted across two or more consecutive assessment periods.');
        }

        nextSteps.push('Tele-mental health consultation or primary care medical consultation.');
        nextSteps.push('Structured evidence-based psychotherapy (e.g. CBT sessions with licensed practitioner).');

        return {
            tier: TIERS.TIER_4.tier,
            tierLabel: TIERS.TIER_4.label,
            urgency: TIERS.TIER_4.urgency,
            requiresHumanReview: TIERS.TIER_4.requiresHumanReview,
            eligibility: TIERS.TIER_4.eligibility,
            disclaimer: STEPPED_CARE_DISCLAIMER,
            reasons,
            nextSteps
        };
    }

    // ── 4. TIER 3: CAMPUS COUNSELOR CONSULTATION ────────────────────────────
    const isModeratePhq9 = phq9Score !== null && phq9Score >= 10 && phq9Score <= 14;
    const isModerateGad7 = gad7Score !== null && gad7Score >= 10 && gad7Score <= 14;
    const hasWorseningTrend = phq9Worsening || gad7Worsening || who5Worsening;

    if (isModeratePhq9 || isModerateGad7 || hasWorseningTrend) {
        if (isModeratePhq9) {
            reasons.push(`Recommended because your PHQ-9 score was ${phq9Score} (moderate depression range).`);
        }
        if (isModerateGad7) {
            reasons.push(`Recommended because your GAD-7 score was ${gad7Score} (moderate anxiety range).`);
        }
        if (phq9Worsening) {
            reasons.push(`PHQ-9 score rose by ${phq9Diff} points since your previous screening (meaningful worsening).`);
        }
        if (gad7Worsening) {
            reasons.push(`GAD-7 score rose by ${gad7Diff} points since your previous screening.`);
        }
        if (who5Worsening) {
            reasons.push(`WHO-5 vitality index dropped by ${Math.abs(who5Diff)}% since your previous screening.`);
        }

        nextSteps.push(`Schedule a 1-on-1 consultation with a campus counselor (${role === 'teacher' ? 'staff support' : 'student counseling'}).`);
        nextSteps.push('Review coping strategies, academic/workload stress factors, and personalized support plan.');

        return {
            tier: TIERS.TIER_3.tier,
            tierLabel: TIERS.TIER_3.label,
            urgency: TIERS.TIER_3.urgency,
            requiresHumanReview: TIERS.TIER_3.requiresHumanReview,
            eligibility: TIERS.TIER_3.eligibility,
            disclaimer: STEPPED_CARE_DISCLAIMER,
            reasons,
            nextSteps
        };
    }

    // ── 5. TIER 2: COMMUNITY & PEER SUPPORT NETWORKS ────────────────────────
    const isLowWho5WithMildOrMinimal = who5Score !== null && who5Score < 52 && (phq9Score === null || phq9Score <= 9) && (gad7Score === null || gad7Score <= 9);

    if (hasPersistentMild || isLowWho5WithMildOrMinimal) {
        if (hasPersistentMild) {
            reasons.push('Mild mood or stress symptoms have persisted over multiple weeks.');
        }
        if (isLowWho5WithMildOrMinimal) {
            reasons.push(`WHO-5 score was ${who5Score}% (reduced vitality) while depressive and anxiety symptoms remain low.`);
        }

        nextSteps.push('Join university wellbeing circles, peer-led support groups, or guided group workshops.');
        nextSteps.push('Participate in campus lifestyle, sleep hygiene, and mindfulness initiatives.');

        return {
            tier: TIERS.TIER_2.tier,
            tierLabel: TIERS.TIER_2.label,
            urgency: TIERS.TIER_2.urgency,
            requiresHumanReview: TIERS.TIER_2.requiresHumanReview,
            eligibility: TIERS.TIER_2.eligibility,
            disclaimer: STEPPED_CARE_DISCLAIMER,
            reasons,
            nextSteps
        };
    }

    // ── 6. TIER 1: GUIDED SELF-CARE & PSYCHOEDUCATION (Default) ─────────────
    if (phq9Score !== null) {
        reasons.push(`PHQ-9 score was ${phq9Score} (minimal or low symptoms).`);
    }
    if (gad7Score !== null) {
        reasons.push(`GAD-7 score was ${gad7Score} (minimal or low anxiety).`);
    }
    if (who5Score !== null) {
        reasons.push(`WHO-5 score was ${who5Score}% (healthy vitality range).`);
    }
    if (reasons.length === 0) {
        reasons.push('Baseline wellbeing indicators are stable with no significant clinical elevation.');
    }

    nextSteps.push('Continue self-directed psychoeducation modules and digital breathing tools in Sukrit.');
    nextSteps.push('Maintain regular sleep rhythms, physical exercise, and social balance.');
    nextSteps.push('Retake screening in 2 weeks to monitor your wellbeing baseline.');

    return {
        tier: TIERS.TIER_1.tier,
        tierLabel: TIERS.TIER_1.label,
        urgency: TIERS.TIER_1.urgency,
        requiresHumanReview: TIERS.TIER_1.requiresHumanReview,
        eligibility: TIERS.TIER_1.eligibility,
        disclaimer: STEPPED_CARE_DISCLAIMER,
        reasons,
        nextSteps
    };
}
