/**
 * scripts/test-stepped-care.js
 * 
 * Unit Test Harness for Transparent Stepped-Care Engine (src/lib/steppedCare.js)
 * Validates Tiers 0 to 5, clinical thresholds, longitudinal trend worsening,
 * persistent symptom detection, crisis overrides, and plain-language reasoning.
 * 
 * Run with: node scripts/test-stepped-care.js
 */

import { calculateSteppedCare, STEPPED_CARE_DISCLAIMER } from '../src/lib/steppedCare.js';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
    totalTests++;
    if (condition) {
        passedTests++;
        console.log(`  ✓ PASS: ${testName}`);
    } else {
        failedTests++;
        console.error(`  ✗ FAIL: ${testName} ${details ? `(${details})` : ''}`);
    }
}

console.log('================================================================');
console.log('STEPPED-CARE ENGINE UNIT TEST SUITE (18 Test Cases)');
console.log('================================================================\n');

// ── TEST 1: Tier 0 Crisis via PHQ-9 Item 9 = 1 ──────────────────────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'PHQ-9': { totalScore: 8, item9Value: 1 }
        }
    });
    assert(res.tier === 0, 'Test 1: Item 9 = 1 escalates to Tier 0');
    assert(res.requiresHumanReview === true, 'Test 1: Tier 0 requires human review');
    assert(res.reasons.some(r => r.includes('PHQ-9 safety item')), 'Test 1: Reason notes safety item');
}

// ── TEST 2: Tier 0 Crisis via PHQ-9 Item 9 = 3 ──────────────────────────────
{
    const res = calculateSteppedCare({
        item9Value: 3,
        latestAssessments: {
            'PHQ-9': { totalScore: 14 }
        }
    });
    assert(res.tier === 0, 'Test 2: Item 9 = 3 escalates to Tier 0 immediately');
}

// ── TEST 3: Tier 0 Crisis via Open Crisis Alert ─────────────────────────────
{
    const res = calculateSteppedCare({
        hasOpenCrisisAlert: true,
        latestAssessments: {
            'PHQ-9': { totalScore: 4, item9Value: 0 }
        }
    });
    assert(res.tier === 0, 'Test 3: Open crisis alert overrides scores to Tier 0');
    assert(res.reasons.some(r => r.includes('active campus crisis alert')), 'Test 3: Reason cites open crisis alert');
}

// ── TEST 4: Tier 1 Minimal Baseline ─────────────────────────────────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'PHQ-9': { totalScore: 2, item9Value: 0 },
            'GAD-7': { totalScore: 1 },
            'WHO-5': { totalScore: 76 }
        }
    });
    assert(res.tier === 1, 'Test 4: Minimal scores assign Tier 1 (Self-care)');
    assert(res.requiresHumanReview === false, 'Test 4: Tier 1 does not require mandatory human review');
}

// ── TEST 5: Tier 1 Single Mild Assessment without Prior History ──────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'PHQ-9': { totalScore: 6, item9Value: 0 }
        }
    });
    assert(res.tier === 1, 'Test 5: First-time mild score without deterioration maps to Tier 1');
}

// ── TEST 6: Tier 2 Persistent Mild Across Two Assessments ───────────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'PHQ-9': { totalScore: 6, item9Value: 0 }
        },
        previousAssessments: {
            'PHQ-9': { totalScore: 7 }
        }
    });
    assert(res.tier === 2, 'Test 6: Persistent mild scores (6 and 7) elevate to Tier 2 (Peer/Community)');
    assert(res.reasons.some(r => r.includes('Mild mood or stress symptoms have persisted')), 'Test 6: Identifies persistent mild');
}

// ── TEST 7: Tier 2 Reduced Vitality (WHO-5 < 52%) with Minimal Depression ───
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'PHQ-9': { totalScore: 3, item9Value: 0 },
            'WHO-5': { totalScore: 44 }
        }
    });
    assert(res.tier === 2, 'Test 7: Low WHO-5 (<52%) with minimal PHQ-9 assigns Tier 2');
    assert(res.reasons.some(r => r.includes('reduced vitality')), 'Test 7: Mentions reduced vitality');
}

// ── TEST 8: Tier 3 Moderate PHQ-9 (Score 12) ────────────────────────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'PHQ-9': { totalScore: 12, item9Value: 0 }
        }
    });
    assert(res.tier === 3, 'Test 8: Moderate PHQ-9 (12) assigns Tier 3 (Campus Counselor)');
    assert(res.requiresHumanReview === true, 'Test 8: Tier 3 requires human review');
}

// ── TEST 9: Tier 3 Moderate GAD-7 (Score 11) ────────────────────────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'GAD-7': { totalScore: 11 }
        }
    });
    assert(res.tier === 3, 'Test 9: Moderate GAD-7 (11) assigns Tier 3');
}

// ── TEST 10: Tier 3 Worsening Trend on PHQ-9 (Rose by 5 Points) ─────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'PHQ-9': { totalScore: 8, item9Value: 0 }
        },
        previousAssessments: {
            'PHQ-9': { totalScore: 3 }
        }
    });
    assert(res.tier === 3, 'Test 10: Mild score with worsening trend (+5 points) elevates to Tier 3');
    assert(res.reasons.some(r => r.includes('rose by 5 points')), 'Test 10: Reason explains delta (+5 points)');
}

// ── TEST 11: Tier 3 Worsening Trend on GAD-7 (Rose by 4 Points) ─────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'GAD-7': { totalScore: 7 }
        },
        previousAssessments: {
            'GAD-7': { totalScore: 3 }
        }
    });
    assert(res.tier === 3, 'Test 11: Mild GAD-7 with worsening (+4 points) elevates to Tier 3');
    assert(res.reasons.some(r => r.includes('rose by 4 points')), 'Test 11: Reason explains GAD-7 delta');
}

// ── TEST 12: Tier 3 Vitality Drop on WHO-5 (Dropped by 16%) ─────────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'WHO-5': { totalScore: 52 }
        },
        previousAssessments: {
            'WHO-5': { totalScore: 68 }
        }
    });
    assert(res.tier === 3, 'Test 12: WHO-5 dropping by >=10% triggers Tier 3 counseling consultation');
}

// ── TEST 13: Tier 4 Moderately Severe PHQ-9 (Score 17) ──────────────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'PHQ-9': { totalScore: 17, item9Value: 0 }
        }
    });
    assert(res.tier === 4, 'Test 13: Moderately severe PHQ-9 (17) assigns Tier 4 (Primary Care / Tele)');
    assert(res.reasons.some(r => r.includes('moderately severe')), 'Test 13: Mentions moderately severe depression');
}

// ── TEST 14: Tier 4 Persistent Moderate Across Consecutive Screenings ───────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'PHQ-9': { totalScore: 12, item9Value: 0 }
        },
        previousAssessments: {
            'PHQ-9': { totalScore: 13 }
        }
    });
    assert(res.tier === 4, 'Test 14: Moderate score persisting across 2 screenings elevates to Tier 4');
    assert(res.reasons.some(r => r.includes('persisted across two or more')), 'Test 14: Cites persistent moderate symptoms');
}

// ── TEST 15: Tier 5 Severe PHQ-9 (Score 22) ─────────────────────────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'PHQ-9': { totalScore: 22, item9Value: 0 }
        }
    });
    assert(res.tier === 5, 'Test 15: Severe PHQ-9 (22) assigns Tier 5 (Specialist Psychiatry/Clinical)');
    assert(res.requiresHumanReview === true, 'Test 15: Tier 5 requires human review');
}

// ── TEST 16: Tier 5 Severe GAD-7 (Score 18) ─────────────────────────────────
{
    const res = calculateSteppedCare({
        latestAssessments: {
            'GAD-7': { totalScore: 18 }
        }
    });
    assert(res.tier === 5, 'Test 16: Severe GAD-7 (18) assigns Tier 5');
    assert(res.reasons.some(r => r.includes('severe anxiety symptoms')), 'Test 16: Cites severe anxiety');
}

// ── TEST 17: Tier 5 Extended Non-Response after 8 Weeks at Tier 4 ───────────
{
    const res = calculateSteppedCare({
        weeksAtTier4: 8,
        latestAssessments: {
            'PHQ-9': { totalScore: 14, item9Value: 0 }
        }
    });
    assert(res.tier === 5, 'Test 17: Non-response after 8 weeks at Tier 4 elevates to Tier 5');
    assert(res.reasons.some(r => r.includes('8 weeks of primary/tele-mental health support')), 'Test 17: Explains 8-week threshold');
}

// ── TEST 18: Fallback / Missing Assessment Handling ─────────────────────────
{
    const res = calculateSteppedCare({});
    assert(res.tier === 1, 'Test 18: Empty assessments fall back cleanly to Tier 1');
    assert(res.disclaimer === STEPPED_CARE_DISCLAIMER, 'Test 18: Mandatory clinical disclaimer present');
    assert(Array.isArray(res.reasons) && res.reasons.length > 0, 'Test 18: Transparent reasons array populated');
    assert(Array.isArray(res.nextSteps) && res.nextSteps.length > 0, 'Test 18: Actionable next steps populated');
}

console.log('\n================================================================');
console.log(`TOTAL: ${totalTests} assertions | PASSED: ${passedTests} | FAILED: ${failedTests}`);
console.log('================================================================\n');

if (failedTests > 0) {
    process.exit(1);
} else {
    console.log('ALL STEPPED-CARE UNIT TESTS PASSED SUCCESSFULLY! ✓\n');
    process.exit(0);
}
