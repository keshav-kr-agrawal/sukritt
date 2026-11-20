'use client';

import React, { useState } from 'react';
import {
    FaShieldAlt,
    FaLock,
    FaExclamationTriangle,
    FaCheck,
    FaArrowRight,
    FaSpinner,
    FaInfoCircle,
    FaHeart,
} from 'react-icons/fa';
import { getRetentionPolicySummary } from '@/lib/retention';

export default function ConsentModal({ user, isOpen, onConsentSaved }) {
    const [step, setStep] = useState(1); // 1 = Consent Toggles & Explanations, 2 = Optional Demographics
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // All toggles DEFAULT TO OFF per Responsible AI & User Privacy rules
    const [consent, setConsent] = useState({
        shareWithCounselor: false,
        shareAnonymisedStats: false,
        shareCareSummary: false,
    });

    // Demographics fields default to 'Prefer not to say'
    const [demographics, setDemographics] = useState({
        ageBand: 'Prefer not to say',
        gender: 'Prefer not to say',
        nationality: 'Prefer not to say',
        language: 'Prefer not to say',
    });

    const retentionSummary = getRetentionPolicySummary();

    if (!isOpen) return null;

    const handleToggle = (key) => {
        setConsent((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/user/consent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    consent,
                    demographics,
                    consentCompleted: true,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Failed to record consent. Please try again.');
                setLoading(false);
                return;
            }

            if (onConsentSaved) {
                onConsentSaved(data);
            }
        } catch {
            setError('Network error while saving privacy preferences.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="consent-modal-title"
        >
            <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
                {/* Header Gradient */}
                <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 p-6 md:p-8 text-white relative">
                    <div className="inline-flex p-3 bg-white/20 rounded-2xl mb-3 backdrop-blur-sm">
                        <FaShieldAlt className="w-6 h-6 text-indigo-100" />
                    </div>
                    <div className="flex items-center justify-between">
                        <h2 id="consent-modal-title" className="text-xl md:text-2xl font-bold tracking-tight">
                            {step === 1 ? 'Your Privacy, Consent & Governance' : 'Optional Demographic Fair-Monitoring'}
                        </h2>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm">
                            Step {step} of 2
                        </span>
                    </div>
                    <p className="mt-2 text-xs md:text-sm text-indigo-100 leading-relaxed max-w-xl">
                        {step === 1
                            ? 'Sukrit puts you in complete control of your mental wellbeing data. Please review what is collected, who has access, and set your preferences.'
                            : 'This information is completely optional and self-declared. It is used strictly for anonymized fairness monitoring to ensure equitable care.'}
                    </p>
                </div>

                {/* ── STEP 1: GRANULAR CONSENT TOGGLES & POLICIES ── */}
                {step === 1 && (
                    <div className="p-6 md:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
                        {/* Explicit Zero Institute Visibility Statement */}
                        <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-900/50 flex items-start gap-3">
                            <FaLock className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
                            <div>
                                <h3 className="font-bold text-xs uppercase tracking-wider text-indigo-900 dark:text-indigo-200">
                                    Zero Employer &amp; Institute Visibility Guarantee
                                </h3>
                                <p className="text-xs text-indigo-800 dark:text-indigo-300 mt-1 leading-relaxed">
                                    Your institution (administrators, professors, employers, and peers) <strong>never</strong> sees your individual questionnaire scores, chat dialogues, or screening results. Only aggregated statistical counts ($k \ge 10$) are visible for institutional planning.
                                </p>
                            </div>
                        </div>

                        {/* Granular Toggles (Defaults to OFF) */}
                        <div className="space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                Granular Consent Options (Default: OFF)
                            </h4>

                            {/* Toggle 1: shareWithCounselor */}
                            <div
                                onClick={() => handleToggle('shareWithCounselor')}
                                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                                    consent.shareWithCounselor
                                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20'
                                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-slate-300'
                                }`}
                            >
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                                            Share Screening Results with Campus Counselors
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                        Allows licensed counselors at your institution to review your validated PHQ-9, GAD-7, and WHO-5 assessment history during 1-on-1 consultations. If switched OFF, counselors cannot view your scores.
                                    </p>
                                </div>
                                <div
                                    className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                                        consent.shareWithCounselor ? 'bg-indigo-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                                    }`}
                                >
                                    <div className="w-4 h-4 rounded-full bg-white shadow-md transform transition-all" />
                                </div>
                            </div>

                            {/* Toggle 2: shareAnonymisedStats */}
                            <div
                                onClick={() => handleToggle('shareAnonymisedStats')}
                                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                                    consent.shareAnonymisedStats
                                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20'
                                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-slate-300'
                                }`}
                            >
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                                            Contribute to Anonymized Campus Wellness Analytics ($k \ge 10$)
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                        Permits your screening status to be pooled into institution-level aggregate statistics with differential privacy ($k \ge 10$ suppression). Identifiers and individual records are never shared.
                                    </p>
                                </div>
                                <div
                                    className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                                        consent.shareAnonymisedStats ? 'bg-indigo-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                                    }`}
                                >
                                    <div className="w-4 h-4 rounded-full bg-white shadow-md transform transition-all" />
                                </div>
                            </div>

                            {/* Toggle 3: shareCareSummary */}
                            <div
                                onClick={() => handleToggle('shareCareSummary')}
                                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                                    consent.shareCareSummary
                                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20'
                                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-slate-300'
                                }`}
                            >
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                                            Share Care Referral Summary with Matched External Clinics
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                        When you accept a stepped-care referral to a specialized provider, shares your baseline questionnaire score to eliminate redundant intake screenings.
                                    </p>
                                </div>
                                <div
                                    className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                                        consent.shareCareSummary ? 'bg-indigo-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                                    }`}
                                >
                                    <div className="w-4 h-4 rounded-full bg-white shadow-md transform transition-all" />
                                </div>
                            </div>
                        </div>

                        {/* Safety Crisis Exception Disclosure */}
                        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
                            <FaExclamationTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                            <div>
                                <span className="font-bold uppercase tracking-wider block mb-0.5">
                                    Mandatory Clinical Safety Exception
                                </span>
                                If you indicate on a screening or in chat that you may be at imminent risk of self-harm, a qualified campus counselor at your institution will be immediately alerted with your identity so human support can be extended to keep you safe.
                            </div>
                        </div>

                        {/* Retention Policy Summary */}
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                                <FaInfoCircle /> Data Retention Periods
                            </h4>
                            <div className="grid gap-2 sm:grid-cols-2 text-xs">
                                {retentionSummary.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800"
                                    >
                                        <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200 mb-0.5">
                                            <span>{item.category}</span>
                                            <span className="font-mono text-indigo-600 dark:text-indigo-400">{item.duration}</span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.detail}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Footer Controls */}
                        <div className="pt-2 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setStep(2)}
                                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                            >
                                <span>Continue to Demographics (Optional)</span>
                                <FaArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                )}

                {/* ── STEP 2: OPTIONAL DEMOGRAPHICS FAIRNESS MONITORING ── */}
                {step === 2 && (
                    <div className="p-6 md:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
                        <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 text-xs text-indigo-900 dark:text-indigo-300 leading-relaxed">
                            <strong>Responsible AI Notice:</strong> Demographics are self-declared, optional, and used strictly in the aggregate to evaluate whether stepped-care interventions are equitable across diverse student populations. They are <strong>never</strong> used to make automated decisions about individuals.
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            {/* Age Band */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                    Age Band
                                </label>
                                <select
                                    value={demographics.ageBand}
                                    onChange={(e) => setDemographics({ ...demographics, ageBand: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm outline-none focus:border-indigo-500"
                                >
                                    <option value="Prefer not to say">Prefer not to say</option>
                                    <option value="16-18">16-18</option>
                                    <option value="19-22">19-22</option>
                                    <option value="23-30">23-30</option>
                                    <option value="31-45">31-45</option>
                                    <option value="46+">46+</option>
                                </select>
                            </div>

                            {/* Gender */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                    Gender
                                </label>
                                <select
                                    value={demographics.gender}
                                    onChange={(e) => setDemographics({ ...demographics, gender: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm outline-none focus:border-indigo-500"
                                >
                                    <option value="Prefer not to say">Prefer not to say</option>
                                    <option value="Female">Female</option>
                                    <option value="Male">Male</option>
                                </select>
                            </div>

                            {/* Preferred Language */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                    Preferred Language
                                </label>
                                <select
                                    value={demographics.language}
                                    onChange={(e) => setDemographics({ ...demographics, language: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm outline-none focus:border-indigo-500"
                                >
                                    <option value="Prefer not to say">Prefer not to say</option>
                                    <option value="English">English</option>
                                    <option value="Arabic">Arabic</option>
                                    <option value="Hindi">Hindi</option>
                                    <option value="Urdu">Urdu</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            {/* Nationality */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                    Nationality / Region
                                </label>
                                <select
                                    value={demographics.nationality}
                                    onChange={(e) => setDemographics({ ...demographics, nationality: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm outline-none focus:border-indigo-500"
                                >
                                    <option value="Prefer not to say">Prefer not to say</option>
                                    <option value="UAE National">UAE National</option>
                                    <option value="GCC Resident">GCC Resident</option>
                                    <option value="International Student">International Student</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>

                        {error && <p className="text-xs text-rose-500 font-semibold">{error}</p>}

                        {/* Footer Controls */}
                        <div className="pt-2 flex items-center justify-between gap-3">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100"
                            >
                                Back
                            </button>
                            <button
                                type="button"
                                disabled={loading}
                                onClick={handleSubmit}
                                className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <FaSpinner className="animate-spin" />
                                        <span>Saving Preferences...</span>
                                    </>
                                ) : (
                                    <>
                                        <FaCheck />
                                        <span>Confirm &amp; Enter Portal</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
