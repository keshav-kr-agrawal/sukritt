/**
 * src/lib/instruments.js
 * 
 * Validated Clinical Screening Instruments for Academic Wellbeing.
 * 
 * CLINICAL & REGULATORY NOTICE:
 * These instruments are standardized clinical screening tools intended to measure symptom
 * frequency and subjective wellbeing over the preceding two weeks. They are NOT diagnostic
 * tools and do NOT substitute for a comprehensive evaluation by a licensed healthcare professional.
 * 
 * CITATIONS:
 * 1. PHQ-9 (Patient Health Questionnaire-9):
 *    Kroenke K, Spitzer RL, Williams JB. The PHQ-9: validity of a brief depression severity measure.
 *    J Gen Intern Med. 2001;16(9):606-613. doi:10.1046/j.1525-1497.2001.016009606.x
 * 
 * 2. GAD-7 (Generalized Anxiety Disorder-7):
 *    Spitzer RL, Kroenke K, Williams JB, Löwe B. A brief measure for assessing generalized anxiety
 *    disorder: the GAD-7. Arch Intern Med. 2006;166(10):1092-1097. doi:10.1001/archinte.166.10.1092
 * 
 * 3. WHO-5 (World Health Organization-Five Well-Being Index):
 *    Topp CW, Østergaard SD, Søndergaard S, Bech P. The WHO-5 Well-Being Index: a systematic review
 *    of the literature. Psychother Psychosom. 2015;84(3):167-176. doi:10.1159/000376585
 */

// ── 1. PHQ-9 (Patient Health Questionnaire-9) ──────────────────────────────────
export const PHQ9 = {
    id: 'PHQ-9',
    name: 'PHQ-9 (Depression Symptom Screening)',
    prompt: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?',
    options: [
        { label: 'Not at all', value: 0 },
        { label: 'Several days', value: 1 },
        { label: 'More than half the days', value: 2 },
        { label: 'Nearly every day', value: 3 },
    ],
    items: [
        { id: 1, text: 'Little interest or pleasure in doing things' },
        { id: 2, text: 'Feeling down, depressed, or hopeless' },
        { id: 3, text: 'Trouble falling or staying asleep, or sleeping too much' },
        { id: 4, text: 'Feeling tired or having little energy' },
        { id: 5, text: 'Poor appetite or overeating' },
        { id: 6, text: 'Feeling bad about yourself — or that you are a failure or have let yourself or your family down' },
        { id: 7, text: 'Trouble concentrating on things, such as reading or academic tasks' },
        { id: 8, text: 'Moving or speaking so slowly that other people could have noticed, or being so fidgety/restless that you have been moving around a lot more than usual' },
        { id: 9, text: 'Thoughts that you would be better off dead, or of hurting yourself in some way', safetyItem: true },
    ],
    minScore: 0,
    maxScore: 27,
    meaningfulChangeThreshold: 5, // Reliable Change Index: ≥ 5 points difference indicates clinically meaningful change
    score: (answers) => {
        // answers: Array of { itemId, value }
        return answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
    },
    scoreFn: (answers) => {
        const totalScore = answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
        const band = PHQ9.getBand(totalScore);
        const item9 = answers.find(a => Number(a.itemId) === 9);
        const item9Value = item9 ? Number(item9.value) || 0 : 0;
        const flags = [];
        if (item9Value >= 1) flags.push('self_harm_risk');
        return { totalScore, band, item9Value, flags };
    },
    getBand: (totalScore) => {
        if (totalScore <= 4) {
            return {
                bandKey: 'minimal',
                label: 'Minimal or No Symptoms',
                color: '#22c55e', // Green
                range: [0, 4],
                whatThisMeans: 'Your responses indicate few or no common depressive symptoms over the past two weeks.',
                whatThisDoesNotMean: 'This does not mean you will never feel down or that stress cannot affect you.',
                suggestedNextStep: 'Continue your self-care practices, good sleep hygiene, and healthy daily routines.',
            };
        }
        if (totalScore <= 9) {
            return {
                bandKey: 'mild',
                label: 'Mild Symptoms',
                color: '#eab308', // Yellow
                range: [5, 9],
                whatThisMeans: 'You reported some mild changes in mood, sleep, or energy over the last two weeks.',
                whatThisDoesNotMean: 'This is not a diagnosis of clinical depression; mild fluctuations are very common during demanding academic periods.',
                suggestedNextStep: 'Focus on consistent sleep, light exercise, and sharing what you are carrying with a friend or campus counselor.',
            };
        }
        if (totalScore <= 14) {
            return {
                bandKey: 'moderate',
                label: 'Moderate Symptoms',
                color: '#f97316', // Orange
                range: [10, 14],
                whatThisMeans: 'Your score shows noticeable symptoms that may be making daily study, concentration, or motivation challenging.',
                whatThisDoesNotMean: 'This does not mean your symptoms are permanent or that you cannot overcome them.',
                suggestedNextStep: 'We encourage you to speak with a campus counselor or doctor who can explore practical coping strategies with you.',
            };
        }
        if (totalScore <= 19) {
            return {
                bandKey: 'moderately_severe',
                label: 'Moderately Severe Symptoms',
                color: '#ea580c', // Dark Orange
                range: [15, 19],
                whatThisMeans: 'Your responses reflect substantial symptoms that are likely having a significant impact on your daily functioning.',
                whatThisDoesNotMean: 'This does not define who you are, nor does it mean support is ineffective.',
                suggestedNextStep: 'Please connect with a campus counselor or professional healthcare provider soon to review supportive interventions.',
            };
        }
        return {
            bandKey: 'severe',
            label: 'Severe Symptoms',
            color: '#ef4444', // Red
            range: [20, 27],
            whatThisMeans: 'Your score suggests prominent, heavy symptoms that warrant immediate, compassionate professional care.',
            whatThisDoesNotMean: 'This does not mean you have to face this alone or that things cannot improve with proper support.',
            suggestedNextStep: 'We strongly recommend speaking with a healthcare professional or campus counselor as soon as possible.',
        };
    },
};

// ── 2. GAD-7 (Generalized Anxiety Disorder-7) ──────────────────────────────────
export const GAD7 = {
    id: 'GAD-7',
    name: 'GAD-7 (Anxiety Symptom Screening)',
    prompt: 'Over the last 2 weeks, how often have you been bothered by the following problems?',
    options: [
        { label: 'Not at all', value: 0 },
        { label: 'Several days', value: 1 },
        { label: 'More than half the days', value: 2 },
        { label: 'Nearly every day', value: 3 },
    ],
    items: [
        { id: 1, text: 'Feeling nervous, anxious, or on edge' },
        { id: 2, text: 'Not being able to stop or control worrying' },
        { id: 3, text: 'Worrying too much about different things' },
        { id: 4, text: 'Trouble relaxing' },
        { id: 5, text: 'Being so restless that it is hard to sit still' },
        { id: 6, text: 'Becoming easily annoyed or irritable' },
        { id: 7, text: 'Feeling afraid, as if something awful might happen' },
    ],
    minScore: 0,
    maxScore: 21,
    meaningfulChangeThreshold: 4, // Reliable Change Index: ≥ 4 points difference indicates clinically meaningful change
    score: (answers) => {
        return answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
    },
    scoreFn: (answers) => {
        const totalScore = answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
        const band = GAD7.getBand(totalScore);
        const flags = [];
        if (totalScore >= 15) flags.push('severe_anxiety');
        return { totalScore, band, flags };
    },
    getBand: (totalScore) => {
        if (totalScore <= 4) {
            return {
                bandKey: 'minimal',
                label: 'Minimal Anxiety',
                color: '#22c55e',
                range: [0, 4],
                whatThisMeans: 'Your score reflects minimal or manageable levels of day-to-day anxiety.',
                whatThisDoesNotMean: 'This does not mean you will never feel nervous before exams or presentations.',
                suggestedNextStep: 'Maintain healthy stress outlets, balanced nutrition, and regular physical movement.',
            };
        }
        if (totalScore <= 9) {
            return {
                bandKey: 'mild',
                label: 'Mild Anxiety',
                color: '#eab308',
                range: [5, 9],
                whatThisMeans: 'You reported some mild tension, worry, or physical restlessness over the last two weeks.',
                whatThisDoesNotMean: 'This is not an anxiety disorder; mild worry is an adaptive human response to life demands.',
                suggestedNextStep: 'Practice basic diaphragmatic breathing, schedule worry time, and take structured study breaks.',
            };
        }
        if (totalScore <= 14) {
            return {
                bandKey: 'moderate',
                label: 'Moderate Anxiety',
                color: '#f97316',
                range: [10, 14],
                whatThisMeans: 'Your score indicates frequent worry or tension that may interfere with relaxation or sleep.',
                whatThisDoesNotMean: 'This does not mean your anxiety cannot be eased with supportive guidance.',
                suggestedNextStep: 'Consider meeting with a counselor to learn evidence-based anxiety management tools such as CBT techniques.',
            };
        }
        return {
            bandKey: 'severe',
            label: 'Severe Anxiety',
            color: '#ef4444',
            range: [15, 21],
            whatThisMeans: 'Your responses suggest high levels of anxiety that are likely causing notable distress in daily activities.',
            whatThisDoesNotMean: 'This does not mean you are powerless; effective therapies exist and provide strong relief.',
            suggestedNextStep: 'We encourage consulting with a mental health professional or campus counselor for dedicated support.',
        };
    },
};

// ── 3. WHO-5 (World Health Organization-Five Well-Being Index) ──────────────────
export const WHO5 = {
    id: 'WHO-5',
    name: 'WHO-5 (Subjective Wellbeing Index)',
    prompt: 'Please indicate for each of the five statements which is closest to how you have been feeling over the last two weeks.',
    options: [
        { label: 'All of the time', value: 5 },
        { label: 'Most of the time', value: 4 },
        { label: 'More than half of the time', value: 3 },
        { label: 'Less than half of the time', value: 2 },
        { label: 'Some of the time', value: 1 },
        { label: 'At no time', value: 0 },
    ],
    items: [
        { id: 1, text: 'I have felt cheerful and in good spirits' },
        { id: 2, text: 'I have felt calm and relaxed' },
        { id: 3, text: 'I have felt active and vigorous' },
        { id: 4, text: 'I woke up feeling fresh and rested' },
        { id: 5, text: 'My daily life has been filled with things that interest me' },
    ],
    minScore: 0,
    maxScore: 100, // Percentage (raw × 4)
    rawMaxScore: 25,
    meaningfulChangeThreshold: 10, // ≥ 10 percentage points represents clinically meaningful change
    score: (answers) => {
        const raw = answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
        return raw * 4; // Standard percentage conversion: 0–100
    },
    getRawScore: (answers) => {
        return answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
    },
    scoreFn: (answers) => {
        const rawScore = answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
        const totalScore = rawScore * 4;
        const band = WHO5.getBand(totalScore);
        const flags = [];
        if (rawScore < 13) flags.push('depression_screening_recommended');
        return { totalScore, rawScore, band, flags };
    },
    getBand: (totalScore) => {
        // totalScore is 0–100 (percentage). Raw < 13 corresponds to score < 52.
        const isLowWellbeing = totalScore < 52;
        if (isLowWellbeing) {
            return {
                bandKey: 'low_wellbeing',
                label: 'Reduced Wellbeing (Follow-up Recommended)',
                color: '#f97316',
                range: [0, 51],
                lowWellbeingFlag: true,
                whatThisMeans: 'Your score suggests reduced psychological wellbeing and vitality over the past two weeks. A raw score under 13 indicates that taking a depression screening (such as the PHQ-9) is recommended.',
                whatThisDoesNotMean: 'This is not an illness in itself; it highlights that your energy, rest, or mood may need attention.',
                suggestedNextStep: 'We recommend completing the PHQ-9 screening and speaking with a counselor about restoring your vitality.',
            };
        }
        if (totalScore <= 70) {
            return {
                bandKey: 'moderate_wellbeing',
                label: 'Moderate Wellbeing',
                color: '#eab308',
                range: [52, 70],
                lowWellbeingFlag: false,
                whatThisMeans: 'Your score indicates fair, satisfactory wellbeing with potential for greater rest and fulfillment.',
                whatThisDoesNotMean: 'This does not mean you have a disorder; everyday balance is a continuous journey.',
                suggestedNextStep: 'Nurture activities that spark curiosity, prioritize sleep, and stay connected with loved ones.',
            };
        }
        return {
            bandKey: 'high_wellbeing',
            label: 'Optimal Wellbeing',
            color: '#22c55e',
            range: [71, 100],
            lowWellbeingFlag: false,
            whatThisMeans: 'Your responses show strong vitality, positive mood, and restful recovery over the last two weeks.',
            whatThisDoesNotMean: 'This does not mean stressful days will not happen.',
            suggestedNextStep: 'Keep engaging in the routines, relationships, and hobbies that nurture your flourishing.',
        };
    },
};

// ── Registry & Helper Functions ──────────────────────────────────────────────
export const INSTRUMENTS = {
    'PHQ-9': PHQ9,
    'GAD-7': GAD7,
    'WHO-5': WHO5,
};

/**
 * Extract the top 3 highest-scoring items (drivers) for explainable results.
 */
export function extractDrivers(instrumentId, answers) {
    const inst = INSTRUMENTS[instrumentId];
    if (!inst) return [];

    const itemMap = new Map(inst.items.map(it => [it.id, it.text]));

    // For WHO-5, lower scores represent greater difficulty (reverse polarity)
    if (instrumentId === 'WHO-5') {
        const sorted = [...answers].sort((a, b) => (Number(a.value) || 0) - (Number(b.value) || 0));
        return sorted.slice(0, 3).map(a => ({
            itemId: a.itemId,
            text: itemMap.get(a.itemId) || `Item ${a.itemId}`,
            value: Number(a.value),
        }));
    }

    // For PHQ-9 & GAD-7, higher scores represent greater symptom burden
    const sorted = [...answers].sort((a, b) => (Number(b.value) || 0) - (Number(a.value) || 0));
    return sorted.slice(0, 3).map(a => ({
        itemId: a.itemId,
        text: itemMap.get(a.itemId) || `Item ${a.itemId}`,
        value: Number(a.value),
    }));
}

/**
 * Compute plain-language change message between two assessment scores.
 */
export function calculateMeaningfulChange(instrumentId, previousAssessment, latestAssessment) {
    if (!previousAssessment || !latestAssessment) return null;
    const inst = INSTRUMENTS[instrumentId];
    if (!inst) return null;

    const diff = latestAssessment.totalScore - previousAssessment.totalScore;
    const absDiff = Math.abs(diff);
    const threshold = inst.meaningfulChangeThreshold;

    const prevDate = new Date(previousAssessment.createdAt);
    const latestDate = new Date(latestAssessment.createdAt);
    const diffDays = Math.max(1, Math.round((latestDate - prevDate) / (1000 * 60 * 60 * 24)));
    const timeSpan = diffDays >= 14 ? `${Math.round(diffDays / 7)} weeks` : `${diffDays} days`;

    // Polarity handling: for WHO-5, higher score is better. For PHQ-9/GAD-7, lower score is better.
    let direction = 'stable';
    if (absDiff >= threshold) {
        if (instrumentId === 'WHO-5') {
            direction = diff > 0 ? 'improving' : 'declining';
        } else {
            direction = diff < 0 ? 'improving' : 'elevating';
        }
    }

    const unit = instrumentId === 'WHO-5' ? '%' : 'points';
    let text = `Your ${inst.id} score went from ${previousAssessment.totalScore}${unit} to ${latestAssessment.totalScore}${unit} over ${timeSpan}`;
    if (direction === 'improving') {
        text += ` (clinically meaningful improvement).`;
    } else if (direction === 'declining' || direction === 'elevating') {
        text += ` (notable change — consider discussing with a counselor).`;
    } else {
        text += ` (stable within expected day-to-day variance).`;
    }

    return {
        direction,
        diff,
        absDiff,
        isMeaningful: absDiff >= threshold,
        text,
    };
}
