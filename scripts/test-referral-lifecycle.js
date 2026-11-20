/**
 * scripts/test-referral-lifecycle.js
 * 
 * Unit Test Harness for Referral Lifecycle Transition State Machine (src/models/Referral.js)
 * Validates:
 * 1. Allowed transitions: recommended -> accepted -> booked -> attended -> followup_done
 * 2. Invalid transitions are strictly rejected
 * 3. Due date calculation (SLA windows: accept=2d, book=5d, attend=14d, followup=28d)
 * 4. Overdue detection and terminal status handling
 * 
 * Run with: node scripts/test-referral-lifecycle.js
 */

import { ALLOWED_TRANSITIONS, calculateDueAt } from '../src/models/Referral.js';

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
console.log('REFERRAL LIFECYCLE & SLA TRANSITION TEST SUITE');
console.log('================================================================\n');

// Helper to test transition validity
function isValidTransition(currentStatus, nextStatus) {
    const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
    return allowed.includes(nextStatus);
}

// ── 1. VALID LIFECYCLE SEQUENCE ─────────────────────────────────────────────
console.log('--- 1. Valid Lifecycle Transitions ---');
assert(isValidTransition('recommended', 'accepted'), 'recommended -> accepted is allowed');
assert(isValidTransition('accepted', 'booked'), 'accepted -> booked is allowed');
assert(isValidTransition('booked', 'attended'), 'booked -> attended is allowed');
assert(isValidTransition('attended', 'followup_done'), 'attended -> followup_done is allowed');

// Alternative valid transitions
assert(isValidTransition('recommended', 'declined'), 'recommended -> declined is allowed');
assert(isValidTransition('recommended', 'cancelled'), 'recommended -> cancelled is allowed');
assert(isValidTransition('accepted', 'cancelled'), 'accepted -> cancelled is allowed');
assert(isValidTransition('booked', 'no_show'), 'booked -> no_show is allowed');
assert(isValidTransition('no_show', 'booked'), 'no_show -> booked (re-booking) is allowed');

// ── 2. INVALID JUMP REJECTIONS ──────────────────────────────────────────────
console.log('\n--- 2. Invalid Jump Rejections ---');
assert(!isValidTransition('recommended', 'booked'), 'recommended -> booked is rejected (must accept first)');
assert(!isValidTransition('recommended', 'attended'), 'recommended -> attended is rejected');
assert(!isValidTransition('recommended', 'followup_done'), 'recommended -> followup_done is rejected');
assert(!isValidTransition('accepted', 'attended'), 'accepted -> attended is rejected (must book first)');
assert(!isValidTransition('accepted', 'followup_done'), 'accepted -> followup_done is rejected');
assert(!isValidTransition('booked', 'followup_done'), 'booked -> followup_done is rejected (must attend first)');
assert(!isValidTransition('followup_done', 'booked'), 'followup_done -> booked is rejected (terminal)');
assert(!isValidTransition('declined', 'accepted'), 'declined -> accepted is rejected (terminal)');
assert(!isValidTransition('cancelled', 'booked'), 'cancelled -> booked is rejected (terminal)');

// ── 3. SLA DUE DATE COMPUTATION ─────────────────────────────────────────────
console.log('\n--- 3. SLA Due Date Computations ---');
const baseDate = new Date('2026-11-01T10:00:00.000Z');

// Target windows: accept:2d, book:5d, attend:14d, followup:28d
const dueAccept = calculateDueAt('recommended', baseDate);
assert(dueAccept !== null, 'calculateDueAt returns date for recommended');
const daysForAccept = Math.round((dueAccept - baseDate) / (1000 * 60 * 60 * 24));
assert(daysForAccept === 2, `recommended due date is +2 days (got ${daysForAccept})`);

const dueBook = calculateDueAt('accepted', baseDate);
const daysForBook = Math.round((dueBook - baseDate) / (1000 * 60 * 60 * 24));
assert(daysForBook === 5, `accepted due date is +5 days (got ${daysForBook})`);

const dueAttend = calculateDueAt('booked', baseDate);
const daysForAttend = Math.round((dueAttend - baseDate) / (1000 * 60 * 60 * 24));
assert(daysForAttend === 14, `booked due date is +14 days (got ${daysForAttend})`);

const dueFollowup = calculateDueAt('attended', baseDate);
const daysForFollowup = Math.round((dueFollowup - baseDate) / (1000 * 60 * 60 * 24));
assert(daysForFollowup === 28, `attended due date is +28 days (got ${daysForFollowup})`);

const dueTerminal = calculateDueAt('followup_done', baseDate);
assert(dueTerminal === null, 'terminal status followup_done has no due date');

// ── 4. OVERDUE LOGIC VERIFICATION ───────────────────────────────────────────
console.log('\n--- 4. Overdue Detection Logic ---');

function checkIsOverdue(status, dueAt, now = Date.now()) {
    const terminalStatuses = ['followup_done', 'declined', 'cancelled'];
    if (terminalStatuses.includes(status)) return false;
    if (!dueAt) return false;
    return now > new Date(dueAt).getTime();
}

const pastDue = new Date(Date.now() - 3600000); // 1 hour ago
const futureDue = new Date(Date.now() + 86400000); // 1 day in future

assert(checkIsOverdue('recommended', pastDue) === true, 'recommended with past dueAt is flagged overdue');
assert(checkIsOverdue('accepted', pastDue) === true, 'accepted with past dueAt is flagged overdue');
assert(checkIsOverdue('booked', pastDue) === true, 'booked with past dueAt is flagged overdue');
assert(checkIsOverdue('attended', pastDue) === true, 'attended with past dueAt is flagged overdue');

assert(checkIsOverdue('recommended', futureDue) === false, 'recommended with future dueAt is not overdue');
assert(checkIsOverdue('booked', futureDue) === false, 'booked with future dueAt is not overdue');

// Terminal statuses are NEVER overdue even if date is past
assert(checkIsOverdue('followup_done', pastDue) === false, 'followup_done is never overdue (terminal)');
assert(checkIsOverdue('cancelled', pastDue) === false, 'cancelled is never overdue (terminal)');
assert(checkIsOverdue('declined', pastDue) === false, 'declined is never overdue (terminal)');

console.log('\n================================================================');
console.log(`TOTAL: ${totalTests} assertions | PASSED: ${passedTests} | FAILED: ${failedTests}`);
console.log('================================================================\n');

if (failedTests > 0) {
    process.exit(1);
} else {
    console.log('ALL REFERRAL LIFECYCLE TESTS PASSED SUCCESSFULLY! ✓\n');
    process.exit(0);
}
