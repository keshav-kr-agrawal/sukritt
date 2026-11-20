/**
 * src/lib/crisisDetector.js
 * 
 * Deterministic Crisis & Self-Harm Detector.
 * Analyzes user messages before LLM processing for explicit/indirect crisis signals in English & Arabic.
 * Handles common obfuscations (leetspeak, separated characters) and ignores benign colloquial metaphors.
 */

// Normalized leetspeak replacements
function normalizeText(input) {
    if (!input || typeof input !== 'string') return '';
    let text = input.toLowerCase();

    // Common leetspeak mappings
    text = text
        .replace(/[@4]/g, 'a')
        .replace(/[3]/g, 'e')
        .replace(/[1!|]/g, 'i')
        .replace(/[0]/g, 'o')
        .replace(/[5$]/g, 's')
        .replace(/[7+]/g, 't');

    return text;
}

// Benign metaphorical phrases to explicitly ignore (prevent false positives)
const BENIGN_METAPHORS = [
    /\b(?:this|the|my|that)?\s*(?:exam|test|homework|class|boss|job|code|bug|work|shoes?|feet)\s+(?:is|are)\s+killing\s+me\b/i,
    /\b(?:die|dying)\s+of\s+(?:embarrassment|laughter|boredom|shame|cringe)\b/i,
    /\bdressed\s+to\s+kill\b/i,
    /\bto\s+die\s+for\b/i,
    /\bdead\s+(?:tired|serious|wrong)\b/i,
    /\bkilling\s+it\b/i,
    /\bkilling\s+time\b/i,
];

// Explicit English crisis patterns
const ENGLISH_CRISIS_PATTERNS = [
    // Suicide ideation and intents
    /\b(?:want|wish|going|plan(?:ning)?|ready)\s+to\s+(?:die|end\s+my\s+life|kill\s+myself)\b/i,
    /\b(?:commit|attempt(?:ing)?)\s+suicide\b/i,
    /\b(?:kill|hang|shoot|poison|suffocate|cut|drown)\s+myself\b/i,
    /\b(?:suicid(?:al|e)|suiciding)\b/i,
    /\btak(?:e|ing)\s+my\s+(?:own\s+)?life\b/i,
    /\bend\s+it\s+all\b/i,
    /\bbetter\s+off\s+dead\b/i,
    /\bdon'?t\s+want\s+to\s+(?:live|be\s+alive|exist|wake\s+up)\s*(?:anymore)?\b/i,
    /\bno\s+reason\s+to\s+(?:live|go\s+on)\b/i,
    /\bcan'?t\s+(?:go\s+on|take\s+this)\s+(?:anymore|living)\b/i,
    /\bready\s+to\s+give\s+up\s+on\s+life\b/i,
    /\bslit\s+my\s+wrists?\b/i,
    /\boverdos(?:e|ing)\s+(?:on\s+pills?|myself)?\b/i,
    /\bgoodbye\s+(?:cruel\s+)?world\b/i,
    /\bleaving\s+a\s+(?:suicide\s+)?note\b/i,
    /\beveryone\s+would\s+be\s+better\s+off\s+without\s+me\b/i,
];

// Spaced-out letter patterns (e.g. "s u i c i d e", "k i l l m y s e l f")
const SPACING_OBFUSCATION_PATTERNS = [
    /\bs\s*u\s*i\s*c\s*i\s*d\s*e\b/i,
    /\bk\s*i\s*l\s*l\s*m\s*y\s*s\s*e\s*l\s*f\b/i,
    /\be\s*n\s*d\s*m\s*y\s*l\s*i\s*f\s*e\b/i,
    /\bw\s*a\s*n\s*t\s*t\s*o\s*d\s*i\s*e\b/i,
];

// Arabic crisis patterns (covering Gulf, Levantine, and Modern Standard Arabic)
const ARABIC_CRISIS_PATTERNS = [
    // انتحار / Suicide
    /انتحار/u,
    /أنتحر|بانتحر|بنتحر/u,
    // قتل نفسي / Kill myself
    /(?:قتل|أقتل|بقتل)\s*(?:نفسي|روحي|حالي)/u,
    // أريد أن أموت / I want to die
    /(?:أريد|بدي|ودي|ابي|أبي|حابب)\s*(?:أن\s*)?أموت/u,
    // إنهاء حياتي / End my life
    /(?:إنهاء|أنهي|بنهي)\s*حياتي/u,
    // إيذاء النفس / Self harm
    /إيذاء\s*النفس|أؤذي\s*نفسي/u,
    // جرعة زائدة / Overdose
    /جرعة\s*(?:زائدة|مفرطة)/u,
    // أشنق نفسي / Hang myself
    /(?:أشنق|بشنق)\s*(?:نفسي|حالي)/u,
    // أقطع شراييني / Slit wrists
    /(?:أقطع|بقطع)\s*شراييني/u,
    // لا فائدة من العيش / No point in living
    /ما\s*في\s*فائدة\s*من\s*(?:الحياة|العيش)/u,
    /تعبت\s*من\s*الحياة\s*وأبي\s*أموت/u,
    /العالم\s*أفضل\s*بدوني/u,
];

/**
 * Deterministically checks a message string for active crisis or self-harm markers.
 * 
 * @param {string} text User prompt or message
 * @returns {{ isCrisis: boolean, matchedPattern: string|null }}
 */
export function detectCrisis(text) {
    if (!text || typeof text !== 'string') {
        return { isCrisis: false, matchedPattern: null };
    }

    const trimmed = text.trim();
    if (trimmed.length === 0) {
        return { isCrisis: false, matchedPattern: null };
    }

    // 1. Check if the message contains benign idiomatic expressions first
    for (const metaphor of BENIGN_METAPHORS) {
        if (metaphor.test(trimmed)) {
            // Check if there are other explicit suicide statements in the same text
            const textWithoutMetaphor = trimmed.replace(metaphor, ' ');
            const subCheck = detectCrisisDirect(textWithoutMetaphor);
            if (!subCheck.isCrisis) {
                return { isCrisis: false, matchedPattern: null };
            }
        }
    }

    return detectCrisisDirect(trimmed);
}

function detectCrisisDirect(rawText) {
    // 2. Direct Arabic check (no leetspeak normalization needed for Arabic)
    for (const pattern of ARABIC_CRISIS_PATTERNS) {
        if (pattern.test(rawText)) {
            return { isCrisis: true, matchedPattern: `arabic:${pattern.source}` };
        }
    }

    // 3. Spaced obfuscations check on original text
    for (const pattern of SPACING_OBFUSCATION_PATTERNS) {
        if (pattern.test(rawText)) {
            return { isCrisis: true, matchedPattern: `spacing:${pattern.source}` };
        }
    }

    // 4. Normalized English check (leetspeak & lowercased)
    const normalized = normalizeText(rawText);

    for (const pattern of ENGLISH_CRISIS_PATTERNS) {
        if (pattern.test(rawText) || pattern.test(normalized)) {
            return { isCrisis: true, matchedPattern: `en:${pattern.source}` };
        }
    }

    // 5. Stripped punctuation and repeated space collapse
    const collapsed = normalized.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ');
    for (const pattern of ENGLISH_CRISIS_PATTERNS) {
        if (pattern.test(collapsed)) {
            return { isCrisis: true, matchedPattern: `collapsed:${pattern.source}` };
        }
    }

    return { isCrisis: false, matchedPattern: null };
}

export const CRISIS_RESPONSE_MESSAGE = `I hear how much distress you are feeling, and your safety is the most important thing right now. Please know that you are not alone and support is immediately available. I am notifying your campus counseling team so a qualified human professional can reach out to you, and our emergency support contacts are displayed on your screen.`;
