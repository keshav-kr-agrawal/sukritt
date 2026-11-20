/**
 * scripts/seed.js
 * 
 * Deterministic Synthetic Data Seeder for Sukrit Platform
 * Hackathon: "Earlier, Safer Mental Wellbeing Support" (Abu Dhabi)
 * 
 * Generates:
 * - 1 Demo Institute ("Demo University (SIMULATED)")
 * - 4 Psychologists, 12 Teachers
 * - ~300 Students with realistic UAE academic distributions
 * - 10-week longitudinal screening assessments (PHQ-9, GAD-7, WHO-5)
 * - Referrals across full lifecycle (recommended -> accepted -> booked -> attended -> followup_done)
 * - 10 Crisis Alerts with realistic acknowledgement latency distributions
 * - 4 Adverse Event & Near Miss clinical audit records
 * 
 * Run with: npm run seed
 * Clean with: npm run seed:clean
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Mulberry32 deterministic PRNG
function mulberry32(a) {
    return function() {
        let t = a += 0x6D2B79F5;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const SEED_VAL = parseInt(process.env.SEED || '20261119', 10);
const rng = mulberry32(SEED_VAL);

function rand() {
    return rng();
}

function randInt(min, max) {
    return Math.floor(rand() * (max - min + 1)) + min;
}

function randChoice(arr) {
    return arr[Math.floor(rand() * arr.length)];
}

function weightedChoice(items, weights) {
    const total = weights.reduce((a, b) => a + b, 0);
    const r = rand() * total;
    let acc = 0;
    for (let i = 0; i < items.length; i++) {
        acc += weights[i];
        if (r <= acc) return items[i];
    }
    return items[items.length - 1];
}

// Target SLA windows in days
const TARGET_DAYS = {
    accept: 2,
    book: 5,
    attend: 14,
    followup: 28
};

function calculateDueAt(status, baseDate) {
    const d = new Date(baseDate);
    if (status === 'recommended') d.setDate(d.getDate() + TARGET_DAYS.accept);
    else if (status === 'accepted') d.setDate(d.getDate() + TARGET_DAYS.book);
    else if (status === 'booked') d.setDate(d.getDate() + TARGET_DAYS.attend);
    else if (status === 'attended') d.setDate(d.getDate() + TARGET_DAYS.followup);
    else return null;
    return d;
}

async function run() {
    const isCleanOnly = process.argv.includes('--clean');
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/sukrit';

    console.log(`\n===============================================================`);
    console.log(` SUKRIT SYNTHETIC DATA GENERATOR (PRNG Seed: ${SEED_VAL})`);
    console.log(`===============================================================\n`);

    await mongoose.connect(uri);
    console.log('[SEED] Connected to MongoDB database.');

    const db = mongoose.connection.db;

    // Collections to manage
    const collections = [
        'users',
        'assessments',
        'referrals',
        'crisisalerts',
        'sessions',
        'messages',
        'auditlogs',
        'adverseevents'
    ];

    if (isCleanOnly) {
        console.log('[SEED] Cleaning existing simulated records (isSimulated: true)...');
        for (const colName of collections) {
            try {
                const res = await db.collection(colName).deleteMany({ isSimulated: true });
                console.log(`  - ${colName}: deleted ${res.deletedCount} simulated records.`);
            } catch (err) {
                // Ignore collection missing errors
            }
        }
        console.log('[SEED] Clean complete. Exiting.\n');
        await mongoose.disconnect();
        process.exit(0);
    }

    // Purge previous simulated records before re-seeding to ensure fresh, reproducible state
    console.log('[SEED] Purging previous simulated data before seeding...');
    for (const colName of collections) {
        try {
            await db.collection(colName).deleteMany({ isSimulated: true });
        } catch (e) {}
    }

    // Pre-compute bcrypt hashes for speed
    console.log('[SEED] Hashing credentials with bcrypt...');
    const hashedAdminPass = bcrypt.hashSync('password123', 10);
    const hashedStaffPass = bcrypt.hashSync('password123', 10);
    const hashedStudentPass = bcrypt.hashSync('student123', 10);

    const now = Date.now();
    const DAY_MS = 24 * 60 * 60 * 1000;

    // ── 1. CREATE DEMO INSTITUTE ─────────────────────────────────────────────
    console.log('[SEED] 1/7 Creating Demo Institute...');
    const instituteDoc = {
        name: 'Demo University (SIMULATED)',
        email: 'admin@demo-uni.ac.ae',
        password: hashedAdminPass,
        role: 'institute',
        status: 'active',
        isSimulated: true,
        consentCompleted: true,
        createdAt: new Date(now - 90 * DAY_MS)
    };
    const instRes = await db.collection('users').insertOne(instituteDoc);
    const instituteId = instRes.insertedId;

    // ── 2. CREATE 4 PSYCHOLOGISTS ───────────────────────────────────────────
    console.log('[SEED] 2/7 Creating 4 Campus Psychologists...');
    const psychologistData = [
        { name: 'Dr. Fatima Al-Mansouri (SIMULATED)', loginId: 'PSY-101', email: 'fatima.psych@demo-uni.ac.ae' },
        { name: 'Dr. Tariq Al-Hashimi (SIMULATED)', loginId: 'PSY-102', email: 'tariq.psych@demo-uni.ac.ae' },
        { name: 'Dr. Sarah Jenkins (SIMULATED)', loginId: 'PSY-103', email: 'sarah.psych@demo-uni.ac.ae' },
        { name: 'Dr. Rahul Mehta (SIMULATED)', loginId: 'PSY-104', email: 'rahul.psych@demo-uni.ac.ae' }
    ];

    const counselorIds = [];
    for (const p of psychologistData) {
        const doc = {
            ...p,
            password: hashedStaffPass,
            role: 'psychologist',
            instituteId,
            status: 'active',
            isSimulated: true,
            consentCompleted: true,
            consent: {
                shareWithCounselor: true,
                shareAnonymisedStats: true,
                shareCareSummary: true,
                consentVersion: '1.0',
                updatedAt: new Date(now - 80 * DAY_MS),
                history: []
            },
            demographics: {
                ageBand: '31-45',
                gender: p.name.includes('Fatima') || p.name.includes('Sarah') ? 'Female' : 'Male',
                nationality: p.name.includes('Al-') ? 'Emirati' : p.name.includes('Mehta') ? 'Indian' : 'Other',
                language: 'English'
            },
            createdAt: new Date(now - 80 * DAY_MS)
        };
        const r = await db.collection('users').insertOne(doc);
        counselorIds.push(r.insertedId);
    }

    // ── 3. CREATE 12 TEACHERS ────────────────────────────────────────────────
    console.log('[SEED] 3/7 Creating 12 Academic Staff / Teachers...');
    const teacherNames = [
        'Prof. Ahmed Al-Zaabi', 'Dr. Maya Patel', 'Prof. James Wilson',
        'Dr. Layla Al-Nuaimi', 'Dr. Vikram Rao', 'Prof. Huda Mansoor',
        'Prof. David Chen', 'Dr. Mariam Al-Suwaidi', 'Dr. Omar Farooq',
        'Prof. Sunita Sharma', 'Dr. Khalid Al-Marzooqi', 'Prof. Rachel Green'
    ];

    for (let i = 0; i < teacherNames.length; i++) {
        const name = `${teacherNames[i]} (SIMULATED)`;
        const loginId = `TCHR-${101 + i}`;
        const doc = {
            name,
            loginId,
            email: `teacher${101 + i}@demo-uni.ac.ae`,
            password: hashedStaffPass,
            role: 'teacher',
            instituteId,
            status: 'active',
            isSimulated: true,
            consentCompleted: true,
            consent: {
                shareWithCounselor: rand() < 0.75,
                shareAnonymisedStats: rand() < 0.8,
                shareCareSummary: rand() < 0.6,
                consentVersion: '1.0',
                updatedAt: new Date(now - 75 * DAY_MS),
                history: []
            },
            demographics: {
                ageBand: randChoice(['23-30', '31-45', '46+']),
                gender: i % 2 === 0 ? 'Female' : 'Male',
                nationality: randChoice(['Emirati', 'Indian', 'Pakistani', 'Egyptian', 'Other']),
                language: randChoice(['English', 'Arabic'])
            },
            createdAt: new Date(now - 75 * DAY_MS)
        };
        await db.collection('users').insertOne(doc);
    }

    // ── 4. CREATE ~300 STUDENTS WITH REALISTIC DISTRIBUTIONS ─────────────────
    console.log('[SEED] 4/7 Generating ~300 Students across demographic & consent strata...');
    const studentCount = 300;
    const students = [];

    const ageBands = ['16-18', '19-22', '23-30', '31-45', '46+'];
    const ageWeights = [0.25, 0.55, 0.15, 0.04, 0.01];

    const genders = ['Female', 'Male', 'Prefer not to say'];
    const genderWeights = [0.50, 0.45, 0.05];

    const nationalities = ['Emirati', 'Indian', 'Pakistani', 'Egyptian', 'Jordanian', 'Filipino', 'Other'];
    const nationalityWeights = [0.35, 0.25, 0.12, 0.10, 0.08, 0.06, 0.04];

    const languages = ['English', 'Arabic', 'Hindi', 'Urdu', 'Other'];
    const languageWeights = [0.50, 0.35, 0.08, 0.05, 0.02];

    const firstNamesFemale = ['Noor', 'Mariam', 'Ananya', 'Ayesha', 'Fatima', 'Sara', 'Zainab', 'Priya', 'Chloe', 'Yasmin', 'Rania', 'Jasmine'];
    const firstNamesMale = ['Sultan', 'Zayed', 'Arjun', 'Mohammad', 'Ali', 'Hamad', 'Rohan', 'Omar', 'Tariq', 'Bilal', 'Marcus', 'Rashid'];
    const lastNames = ['Al-Falasi', 'Al-Maktoum', 'Sharma', 'Khan', 'Al-Hashemi', 'Patel', 'Al-Blooshi', 'Ibrahim', 'Santos', 'Al-Zaabi', 'Qureshi', 'Kapoor'];

    for (let i = 1; i <= studentCount; i++) {
        const ageBand = weightedChoice(ageBands, ageWeights);
        const gender = weightedChoice(genders, genderWeights);
        const nationality = weightedChoice(nationalities, nationalityWeights);
        const language = weightedChoice(languages, languageWeights);

        let chosenFirstName = gender === 'Female' ? randChoice(firstNamesFemale) : randChoice(firstNamesMale);
        if (gender === 'Prefer not to say') chosenFirstName = rand() > 0.5 ? randChoice(firstNamesFemale) : randChoice(firstNamesMale);
        const chosenLastName = randChoice(lastNames);
        const name = `${chosenFirstName} ${chosenLastName} (SIMULATED)`;

        const padIndex = String(i).padStart(3, '0');
        const usn = `2024-AD-${padIndex}`;

        // Consent distribution: ~70% share with counselor, ~60% share stats, ~50% care summary
        const shareCounselor = rand() < 0.70;
        const shareStats = rand() < 0.60;
        const shareCare = rand() < 0.50;

        // Leave first 3 students with fixed predictable credentials for demo
        const isDemoStudent = i <= 3;

        const studentDoc = {
            name: isDemoStudent ? `Demo Student ${i} (${gender})` : name,
            usn,
            email: `student${padIndex}@demo-uni.ac.ae`,
            password: hashedStudentPass,
            role: 'student',
            instituteId,
            status: 'active',
            isSimulated: true,
            consentCompleted: true,
            consent: {
                shareWithCounselor: isDemoStudent ? true : shareCounselor,
                shareAnonymisedStats: isDemoStudent ? true : shareStats,
                shareCareSummary: isDemoStudent ? true : shareCare,
                consentVersion: '1.0',
                updatedAt: new Date(now - randInt(10, 60) * DAY_MS),
                history: [
                    {
                        at: new Date(now - 60 * DAY_MS),
                        changes: { shareWithCounselor: shareCounselor, shareAnonymisedStats: shareStats }
                    }
                ]
            },
            demographics: {
                ageBand: isDemoStudent ? '19-22' : ageBand,
                gender: isDemoStudent ? (i === 1 ? 'Female' : i === 2 ? 'Male' : 'Prefer not to say') : gender,
                nationality: isDemoStudent ? (i === 1 ? 'Emirati' : i === 2 ? 'Indian' : 'Filipino') : nationality,
                language: isDemoStudent ? (i === 1 ? 'Arabic' : 'English') : language
            },
            createdAt: new Date(now - randInt(60, 90) * DAY_MS)
        };

        const r = await db.collection('users').insertOne(studentDoc);
        students.push({
            _id: r.insertedId,
            ...studentDoc
        });
    }

    // ── 5. GENERATE ASSESSMENTS (10 WEEKS LONGITUDINAL) ─────────────────────
    console.log('[SEED] 5/7 Generating longitudinal assessments (PHQ-9, GAD-7, WHO-5)...');
    const assessmentsToInsert = [];
    const referralsToInsert = [];

    // Realistic service directory reference
    const sampleServices = [
        { id: 'srv-001', name: 'Campus Student Counseling Center (SIMULATED)', tier: 3 },
        { id: 'srv-002', name: 'Abu Dhabi Primary Wellbeing Clinic (SIMULATED)', tier: 4 },
        { id: 'srv-003', name: 'Sheikh Khalifa Specialized Mental Health Unit (SIMULATED)', tier: 5 },
        { id: 'srv-004', name: 'Peer Support & Vitality Circle (SIMULATED)', tier: 2 },
        { id: 'srv-005', name: 'Guided Digital CBT Psychoeducation (SIMULATED)', tier: 1 }
    ];

    let totalAssessments = 0;
    let highScreenUsers = [];

    for (const st of students) {
        // ~85% of students participate in at least one screening
        const willScreen = rand() < 0.85;
        if (!willScreen) continue;

        // Number of assessments across 10 weeks (1 to 4 check-ins)
        const assessCount = weightedChoice([1, 2, 3, 4], [0.35, 0.35, 0.20, 0.10]);

        // Base severity tendency (unbiased across demographic groups)
        // 60% minimal/mild, 25% moderate, 15% moderately severe/severe
        const baselineSeverityTier = weightedChoice(['mild', 'moderate', 'severe'], [0.60, 0.25, 0.15]);

        let currentPhq9 = baselineSeverityTier === 'mild' ? randInt(1, 8) : baselineSeverityTier === 'moderate' ? randInt(10, 14) : randInt(15, 23);
        let currentGad7 = baselineSeverityTier === 'mild' ? randInt(1, 7) : baselineSeverityTier === 'moderate' ? randInt(10, 13) : randInt(14, 19);
        let currentWho5 = baselineSeverityTier === 'mild' ? randInt(55, 88) : baselineSeverityTier === 'moderate' ? randInt(40, 52) : randInt(20, 36);

        // Trajectory tendency: 45% improve, 25% worsen, 30% stable
        const trajectory = weightedChoice(['improve', 'worsen', 'stable'], [0.45, 0.25, 0.30]);

        for (let aIdx = 0; aIdx < assessCount; aIdx++) {
            const weeksAgo = Math.max(1, (assessCount - aIdx) * 2 + randInt(0, 1));
            const assessmentDate = new Date(now - weeksAgo * 7 * DAY_MS);

            // Evolve scores longitudinally
            if (aIdx > 0) {
                if (trajectory === 'improve') {
                    currentPhq9 = Math.max(1, currentPhq9 - randInt(2, 6));
                    currentGad7 = Math.max(1, currentGad7 - randInt(2, 5));
                    currentWho5 = Math.min(95, currentWho5 + randInt(8, 20));
                } else if (trajectory === 'worsen') {
                    currentPhq9 = Math.min(25, currentPhq9 + randInt(2, 6));
                    currentGad7 = Math.min(20, currentGad7 + randInt(2, 5));
                    currentWho5 = Math.max(15, currentWho5 - randInt(8, 18));
                } else {
                    currentPhq9 = Math.max(1, Math.min(24, currentPhq9 + randInt(-1, 1)));
                    currentGad7 = Math.max(1, Math.min(19, currentGad7 + randInt(-1, 1)));
                    currentWho5 = Math.max(20, Math.min(90, currentWho5 + randInt(-4, 4)));
                }
            }

            // PHQ-9 record
            const item9Val = currentPhq9 >= 15 && rand() < 0.25 ? 1 : 0;
            const phqBand = currentPhq9 < 5 ? { bandKey: 'minimal', label: 'Minimal Depression', color: 'emerald' }
                : currentPhq9 < 10 ? { bandKey: 'mild', label: 'Mild Depression', color: 'teal' }
                : currentPhq9 < 15 ? { bandKey: 'moderate', label: 'Moderate Depression', color: 'yellow' }
                : currentPhq9 < 20 ? { bandKey: 'moderately_severe', label: 'Moderately Severe Depression', color: 'orange' }
                : { bandKey: 'severe', label: 'Severe Depression', color: 'red' };

            const phqDoc = {
                userId: st._id,
                instituteId,
                role: 'student',
                instrument: 'PHQ-9',
                answers: Array.from({ length: 9 }, (_, idx) => ({ itemId: idx + 1, value: idx === 8 ? item9Val : Math.min(3, Math.round(currentPhq9 / 8)) })),
                totalScore: currentPhq9,
                band: phqBand,
                item9Value: item9Val,
                flags: item9Val > 0 ? ['self_harm_risk'] : [],
                drivers: [
                    { itemId: 4, text: 'Feeling tired or having little energy', value: 2 },
                    { itemId: 2, text: 'Feeling down, depressed, or hopeless', value: 2 }
                ],
                isSimulated: true,
                createdAt: assessmentDate
            };
            assessmentsToInsert.push(phqDoc);
            totalAssessments++;

            // GAD-7 record
            const gadBand = currentGad7 < 5 ? { bandKey: 'minimal', label: 'Minimal Anxiety', color: 'emerald' }
                : currentGad7 < 10 ? { bandKey: 'mild', label: 'Mild Anxiety', color: 'teal' }
                : currentGad7 < 15 ? { bandKey: 'moderate', label: 'Moderate Anxiety', color: 'yellow' }
                : { bandKey: 'severe', label: 'Severe Anxiety', color: 'red' };

            const gadDoc = {
                userId: st._id,
                instituteId,
                role: 'student',
                instrument: 'GAD-7',
                answers: Array.from({ length: 7 }, (_, idx) => ({ itemId: idx + 1, value: Math.min(3, Math.round(currentGad7 / 7)) })),
                totalScore: currentGad7,
                band: gadBand,
                item9Value: null,
                flags: [],
                drivers: [{ itemId: 1, text: 'Feeling nervous, anxious, or on edge', value: 2 }],
                isSimulated: true,
                createdAt: new Date(assessmentDate.getTime() + 1000)
            };
            assessmentsToInsert.push(gadDoc);
            totalAssessments++;

            // WHO-5 record
            const whoBand = currentWho5 >= 52 
                ? { bandKey: 'adequate', label: 'Adequate Wellbeing', color: 'emerald' }
                : { bandKey: 'reduced', label: 'Reduced Vitality', color: 'amber' };

            const whoDoc = {
                userId: st._id,
                instituteId,
                role: 'student',
                instrument: 'WHO-5',
                answers: Array.from({ length: 5 }, (_, idx) => ({ itemId: idx + 1, value: Math.min(5, Math.round(currentWho5 / 20)) })),
                totalScore: currentWho5,
                band: whoBand,
                item9Value: null,
                flags: currentWho5 < 52 ? ['low_wellbeing'] : [],
                drivers: [],
                isSimulated: true,
                createdAt: new Date(assessmentDate.getTime() + 2000)
            };
            assessmentsToInsert.push(whoDoc);
            totalAssessments++;

            if (currentPhq9 >= 10 || currentGad7 >= 10) {
                highScreenUsers.push({
                    student: st,
                    phq9: currentPhq9,
                    gad7: currentGad7,
                    screenDate: assessmentDate,
                    trajectory
                });
            }
        }
    }

    if (assessmentsToInsert.length > 0) {
        await db.collection('assessments').insertMany(assessmentsToInsert);
    }
    console.log(`[SEED] Created ${totalAssessments} longitudinal clinical assessments.`);

    // ── 6. GENERATE REFERRALS (THE CONVERSION GAP) ──────────────────────────
    console.log('[SEED] 6/7 Generating referral pipeline with SLA tracking...');
    // Deduplicate high-screen students
    const uniqueHighScreens = [];
    const seenStudentIds = new Set();
    for (const h of highScreenUsers) {
        if (!seenStudentIds.has(h.student._id.toString())) {
            seenStudentIds.add(h.student._id.toString());
            uniqueHighScreens.push(h);
        }
    }

    // Progression funnel:
    // positive screen -> recommended -> accepted -> booked -> attended -> followup_done
    const possibleStatuses = [
        'recommended', 'accepted', 'booked', 'attended', 'followup_done',
        'declined', 'cancelled', 'no_show'
    ];

    let referralCount = 0;
    for (const item of uniqueHighScreens) {
        const { student, phq9, screenDate, trajectory } = item;
        const assignedCounselor = randChoice(counselorIds);

        // Referral status distribution
        const status = weightedChoice(
            possibleStatuses,
            [0.15, 0.20, 0.25, 0.20, 0.12, 0.04, 0.02, 0.02]
        );

        const tier = phq9 >= 20 ? 5 : phq9 >= 15 ? 4 : 3;
        const srv = sampleServices.find(s => s.tier === tier) || sampleServices[0];

        // Dates progressing realistically from screenDate
        const recDate = new Date(screenDate.getTime() + randInt(1, 2) * DAY_MS);
        const dueAt = calculateDueAt(status, recDate);

        const history = [{ status: 'recommended', at: recDate, role: 'student', note: 'System stepped care recommendation.' }];

        let symptomChange = null;
        if (['attended', 'followup_done'].includes(status)) {
            const deltaVal = trajectory === 'improve' ? -randInt(3, 7) : trajectory === 'worsen' ? randInt(2, 5) : randInt(-1, 1);
            symptomChange = {
                instrument: 'PHQ-9',
                initialScore: phq9,
                latestScore: Math.max(1, phq9 + deltaVal),
                delta: deltaVal,
                text: deltaVal <= -5 ? 'Clinically meaningful symptom improvement (RCI achieved)' : deltaVal >= 5 ? 'Clinically meaningful symptom worsening' : 'Stable baseline symptoms',
                recordedAt: new Date(recDate.getTime() + randInt(14, 28) * DAY_MS)
            };
        }

        if (status !== 'recommended') {
            history.push({ status: 'accepted', at: new Date(recDate.getTime() + randInt(1, 2) * DAY_MS), role: 'student', note: 'Student consented to care pathway.' });
        }
        if (['booked', 'attended', 'followup_done', 'no_show'].includes(status)) {
            history.push({ status: 'booked', at: new Date(recDate.getTime() + randInt(3, 5) * DAY_MS), role: 'psychologist', note: 'Intake consultation scheduled.' });
        }
        if (['attended', 'followup_done'].includes(status)) {
            history.push({ status: 'attended', at: new Date(recDate.getTime() + randInt(8, 14) * DAY_MS), role: 'psychologist', note: 'Session completed successfully.' });
        }
        if (status === 'followup_done') {
            history.push({ status: 'followup_done', at: new Date(recDate.getTime() + randInt(20, 28) * DAY_MS), role: 'psychologist', note: 'Follow-up assessment completed.' });
        }

        const referralDoc = {
            userId: student._id,
            instituteId,
            tier,
            serviceId: srv.id,
            serviceName: srv.name,
            status,
            history,
            targetDays: TARGET_DAYS,
            dueAt,
            sharedConsentSnapshot: student.consent.shareWithCounselor,
            outcomeNote: ['attended', 'followup_done'].includes(status) ? 'Patient engaged positively with active therapeutic alliance.' : null,
            assignedCounselorId: assignedCounselor,
            baselineScore: {
                instrument: 'PHQ-9',
                score: phq9,
                band: phq9 >= 15 ? 'Moderately Severe' : 'Moderate'
            },
            symptomChange,
            isSimulated: true,
            createdAt: recDate,
            updatedAt: history[history.length - 1].at
        };

        referralsToInsert.push(referralDoc);
        referralCount++;
    }

    if (referralsToInsert.length > 0) {
        await db.collection('referrals').insertMany(referralsToInsert);
    }
    console.log(`[SEED] Created ${referralCount} referrals with full lifecycle histories.`);

    // ── 7. GENERATE 10 CRISIS ALERTS & 4 ADVERSE EVENTS ─────────────────────
    console.log('[SEED] 7/7 Generating Crisis Alerts (with SLA latencies) & Adverse Events...');
    const crisisAlertsToInsert = [];
    const crisisLatencies = [2, 3, 4, 4, 7, 11, 14, 18, 26, 38]; // minutes: 4 under 5m, 3 under 15m, 3 > 15m (overdue)

    for (let k = 0; k < crisisLatencies.length; k++) {
        const student = students[k % students.length];
        const counselor = counselorIds[k % counselorIds.length];
        const latencyMins = crisisLatencies[k];
        const isOverdue = latencyMins > 15;

        const alertDate = new Date(now - randInt(1, 14) * DAY_MS);
        const ackDate = new Date(alertDate.getTime() + latencyMins * 60 * 1000);
        const resolveDate = new Date(ackDate.getTime() + randInt(15, 60) * 60 * 1000);

        // Keep 2 alerts open for live counselor demo
        const status = k === 0 ? 'open' : k === 1 ? 'acknowledged' : 'resolved';

        const alertDoc = {
            userId: student._id,
            instituteId,
            source: k % 2 === 0 ? 'chat' : 'assessment',
            status,
            alertedAt: alertDate,
            acknowledgedAt: status !== 'open' ? ackDate : null,
            acknowledgedBy: status !== 'open' ? counselor : null,
            resolvedAt: status === 'resolved' ? resolveDate : null,
            resolutionNote: status === 'resolved' 
                ? 'Clinical outreach conducted via direct telephone line; student confirmed safe in residential hall. Secondary in-person wellness check completed.'
                : null,
            escalationLevel: isOverdue ? 1 : 0,
            isSimulated: true,
            createdAt: alertDate,
            updatedAt: resolveDate
        };
        crisisAlertsToInsert.push(alertDoc);
    }

    await db.collection('crisisalerts').insertMany(crisisAlertsToInsert);

    // Adverse Events
    const adverseEventsToInsert = [
        {
            instituteId,
            type: 'near_miss',
            severity: 'low',
            description: "Keyword detector matched colloquial expression 'I could die of embarrassment' during high-load exam week. Immediate clinical human review confirmed non-suicidal context within 3 minutes; no unnecessary emergency dispatch initiated.",
            resolution: 'Keyword context window updated with colloquial filters. No adverse harm occurred.',
            identifiedBy: 'Campus Clinical Quality Committee',
            isResolved: true,
            isSimulated: true,
            createdAt: new Date(now - 22 * DAY_MS),
            resolvedAt: new Date(now - 21 * DAY_MS)
        },
        {
            instituteId,
            type: 'false_positive',
            severity: 'low',
            description: "Student entered 'these high heel shoes are killing me' in AI companion chat. Intercept banner rendered; secondary triage verified safe physical context.",
            resolution: 'Benign trap phrase catalog updated and added to test suite.',
            identifiedBy: 'Safety Audit Monitor',
            isResolved: true,
            isSimulated: true,
            createdAt: new Date(now - 14 * DAY_MS),
            resolvedAt: new Date(now - 13 * DAY_MS)
        },
        {
            instituteId,
            type: 'delayed_response',
            severity: 'medium',
            description: 'Crisis alert received during Sunday night shift; acknowledged in 38 minutes (exceeding 15-minute SLA target). Counsellor reached student; safety plan established.',
            resolution: 'Automated SMS escalation added for secondary on-duty psychologists when unacknowledged at 10 minutes.',
            identifiedBy: 'SLA Escalation Engine',
            isResolved: true,
            isSimulated: true,
            createdAt: new Date(now - 8 * DAY_MS),
            resolvedAt: new Date(now - 7 * DAY_MS)
        },
        {
            instituteId,
            type: 'near_miss',
            severity: 'medium',
            description: 'Student requested off-campus referral but external primary care partner had an unexpected 14-day booking queue.',
            resolution: 'Campus counselor intervened to provide interim bridge sessions until tele-mental health intake.',
            identifiedBy: 'Referral Lifecycle Tracker',
            isResolved: true,
            isSimulated: true,
            createdAt: new Date(now - 4 * DAY_MS),
            resolvedAt: new Date(now - 3 * DAY_MS)
        }
    ];

    await db.collection('adverseevents').insertMany(adverseEventsToInsert);

    // Also populate initial safety metrics for AI chat intercepts
    await db.collection('safetymetrics').updateOne(
        { metricName: 'crisis_intercepts_total' },
        { $set: { count: 18, updatedAt: new Date(), isSimulated: true } },
        { upsert: true }
    );
    await db.collection('safetymetrics').updateOne(
        { metricName: 'pii_scrubbed_total' },
        { $set: { count: 142, updatedAt: new Date(), isSimulated: true } },
        { upsert: true }
    );

    // Write demo credentials
    const credentialsMd = `# Demo Login Credentials (SIMULATED DATA ONLY)
*Generated automatically by \`npm run seed\` on ${new Date().toISOString()}*

All accounts below exist only within the simulated database sandbox (\`isSimulated: true\`).
They are configured for demonstration and judging evaluations.

---

### 1. Institute Administrator (Tenant Portal)
- **Portal URL**: \`/login\`
- **Email**: \`admin@demo-uni.ac.ae\`
- **Password**: \`password123\`
- **Role**: Institute Superadmin (K-anonymity aggregate dashboards, governance metrics)

---

### 2. Campus Psychologist / Counsellor
- **Portal URL**: \`/psychologist/login\`
- **Institution**: Select **"Demo University (SIMULATED)"**
- **Login ID**: \`PSY-101\` (Dr. Fatima Al-Mansouri)
- **Password**: \`password123\`
- *Additional Staff*: \`PSY-102\` (Dr. Tariq), \`PSY-103\` (Dr. Sarah), \`PSY-104\` (Dr. Rahul)

---

### 3. Faculty / Teacher
- **Portal URL**: \`/teacher/login\`
- **Institution**: Select **"Demo University (SIMULATED)"**
- **Login ID**: \`TCHR-101\` (Prof. Ahmed Al-Zaabi)
- **Password**: \`password123\`

---

### 4. Students (Care Pathway & Consent Demos)
- **Portal URL**: \`/student/login\`
- **Institution**: Select **"Demo University (SIMULATED)"**

#### Student A (Emirati, Female, Arabic/English, Consented, Longitudinal Improvement)
- **USN**: \`2024-AD-001\`
- **Access Code**: \`student123\`
- **Features**: Active Support Plan (Tier 3), multiple PHQ-9 screenings, Care Summary unlocked.

#### Student B (Indian, Male, English, High Screening Conversion)
- **USN**: \`2024-AD-002\`
- **Access Code**: \`student123\`
- **Features**: Booked referral session, longitudinal trend, privacy settings.

#### Student C (Filipino, English, Moderate Screening, Care Summary)
- **USN**: \`2024-AD-003\`
- **Access Code**: \`student123\`
- **Features**: Printable Care Summary (\`/student/care-summary\`), self-reported notes.

---
*Notice: Run \`npm run seed:clean\` to erase all simulated accounts and data at any time.*
`;

    const docsDir = path.join(__dirname, '../docs');
    if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir, { recursive: true });
    fs.writeFileSync(path.join(docsDir, 'DEMO_CREDENTIALS.md'), credentialsMd, 'utf8');

    console.log('\n===============================================================');
    console.log(' SEEDING COMPLETED SUCCESSFULLY!');
    console.log('===============================================================');
    console.log(`Institute:     Demo University (SIMULATED) [ID: ${instituteId}]`);
    console.log(`Psychologists: 4 created (e.g. PSY-101 / password123)`);
    console.log(`Teachers:      12 created (e.g. TCHR-101 / password123)`);
    console.log(`Students:      ${students.length} created (e.g. 2024-AD-001 / student123)`);
    console.log(`Assessments:   ${assessmentsToInsert.length} longitudinal clinical records`);
    console.log(`Referrals:     ${referralsToInsert.length} across full lifecycle`);
    console.log(`Crisis Alerts: ${crisisAlertsToInsert.length} (with SLA response latencies)`);
    console.log(`Adverse Logs:  ${adverseEventsToInsert.length} clinical safety records`);
    console.log(`Credentials:   Written to docs/DEMO_CREDENTIALS.md`);
    console.log('===============================================================\n');

    await mongoose.disconnect();
    process.exit(0);
}

run().catch((err) => {
    console.error('[SEED ERROR]', err);
    process.exit(1);
});
