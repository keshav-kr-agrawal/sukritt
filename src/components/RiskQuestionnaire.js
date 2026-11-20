'use client';

import React, { useState, useEffect } from 'react';
import {
    FaShieldAlt,
    FaArrowRight,
    FaArrowLeft,
    FaSpinner,
    FaCheckCircle,
    FaInfoCircle,
    FaExclamationCircle,
    FaTimes,
} from 'react-icons/fa';
import { INSTRUMENTS } from '@/lib/instruments';
import EmergencyModal from '@/components/EmergencyModal';
import { getClientLanguage } from '@/lib/i18n';

export default function RiskQuestionnaire({
    user,
    initialInstrument = 'PHQ-9',
    onComplete,
    onClose,
    onOpenCounselorChat,
}) {
    const isTeacher = user?.role === 'teacher';
    const [selectedInstrument, setSelectedInstrument] = useState(initialInstrument);
    const [isArabic, setIsArabic] = useState(false);

    useEffect(() => {
        setIsArabic(getClientLanguage() === 'ar');
    }, []);
    const [step, setStep] = useState(0); // 0 = Intro/Instrument Select, 1..N = Items, N+1 = Results
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);
    const [showCrisisModal, setShowCrisisModal] = useState(false);

    const instConfig = INSTRUMENTS[selectedInstrument] || INSTRUMENTS['PHQ-9'];
    const totalQuestions = instConfig.items.length;
    const currentItem = step > 0 && step <= totalQuestions ? instConfig.items[step - 1] : null;
    const progress = step === 0 ? 0 : Math.round((step / totalQuestions) * 100);
    const hasCurrentAnswer = currentItem && answers[currentItem.id] !== undefined;

    // Reset answers when instrument changes
    useEffect(() => {
        setAnswers({});
        setStep(0);
        setResult(null);
        setError('');
    }, [selectedInstrument]);

    const handleSelectOption = (value) => {
        if (!currentItem) return;
        setAnswers((prev) => ({
            ...prev,
            [currentItem.id]: value,
        }));
    };

    const handleNext = () => {
        if (step < totalQuestions) {
            setStep((s) => s + 1);
        } else {
            handleSubmit();
        }
    };

    const handleBack = () => {
        if (step > 1) {
            setStep((s) => s - 1);
        } else {
            setStep(0);
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        const formattedAnswers = instConfig.items.map((item) => ({
            itemId: item.id,
            value: answers[item.id] !== undefined ? answers[item.id] : 0,
        }));

        try {
            const res = await fetch('/api/assessment/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instrument: selectedInstrument,
                    answers: formattedAnswers,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Failed to submit assessment. Please try again.');
                setLoading(false);
                return;
            }

            setResult(data.assessment);
            if (data.crisis) {
                setShowCrisisModal(true);
            }
        } catch {
            setError('Network error occurred while submitting. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    // ── RESULT SCREEN ────────────────────────────────────────────────────────────
    if (result) {
        return (
            <div
                className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="assessment-result-title"
            >
                <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    {/* Screening Disclaimer Banner */}
                    <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-3 flex items-center justify-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                        <FaInfoCircle className="w-4 h-4 flex-shrink-0" />
                        <span>This is a validated screening tool, not a clinical diagnosis.</span>
                    </div>

                    <div className="p-6 md:p-8 space-y-6">
                        {/* Header & Score Badge */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                            <div>
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    {selectedInstrument} Assessment Completed
                                </span>
                                <h2 id="assessment-result-title" className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                    Your Screening Summary
                                </h2>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <div className="text-xs text-slate-400">Total Score</div>
                                    <div className="text-2xl font-black text-slate-800 dark:text-slate-100">
                                        {result.totalScore}
                                        {selectedInstrument === 'WHO-5' ? '%' : ''}
                                    </div>
                                </div>
                                <span
                                    className="px-4 py-2 rounded-xl text-sm font-bold text-white shadow-sm"
                                    style={{ backgroundColor: result.band?.color || '#3b82f6' }}
                                >
                                    {result.band?.label}
                                </span>
                            </div>
                        </div>

                        {/* Explainable Result Cards */}
                        <div className="space-y-4">
                            {/* What This Means */}
                            <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-1 flex items-center gap-2">
                                    <FaCheckCircle /> What this means
                                </h3>
                                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                                    {result.band?.whatThisMeans}
                                </p>
                            </div>

                            {/* What This Does NOT Mean */}
                            <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 mb-1 flex items-center gap-2">
                                    <FaExclamationCircle /> What this does NOT mean
                                </h3>
                                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                                    {result.band?.whatThisDoesNotMean}
                                </p>
                            </div>

                            {/* What You Can Do Next */}
                            <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-1 flex items-center gap-2">
                                    <FaShieldAlt /> What you can do next
                                </h3>
                                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                                    {result.band?.suggestedNextStep}
                                </p>
                            </div>

                            {/* What Drove This Result */}
                            {result.drivers && result.drivers.length > 0 && (
                                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                                        What drove this result (Top factors in your responses)
                                    </h3>
                                    <ul className="space-y-2">
                                        {result.drivers.map((driver, idx) => (
                                            <li
                                                key={idx}
                                                className="text-xs text-slate-700 dark:text-slate-300 flex items-start justify-between gap-4 p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800"
                                            >
                                                <span>{driver.text}</span>
                                                <span className="font-semibold text-slate-500 flex-shrink-0">
                                                    Score: {driver.value}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* Finish & Exit Actions */}
                        <div className="pt-2 flex flex-col sm:flex-row gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    if (onComplete) onComplete(result);
                                    if (onClose) onClose();
                                }}
                                className="flex-1 px-5 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-md transition-all text-center"
                            >
                                Done &amp; View History
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setResult(null);
                                    setStep(0);
                                    setAnswers({});
                                }}
                                className="px-5 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition-colors"
                            >
                                Take Another Instrument
                            </button>
                        </div>
                    </div>
                </div>

                {/* Crisis Emergency Modal if Item 9 was triggered */}
                <EmergencyModal
                    isOpen={showCrisisModal}
                    onClose={() => setShowCrisisModal(false)}
                    onOpenCounselorChat={onOpenCounselorChat}
                />
            </div>
        );
    }

    // ── STEP 0: INTRO & INSTRUMENT SELECTOR ───────────────────────────────────────
    if (step === 0) {
        return (
            <div
                className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="questionnaire-intro-title"
            >
                <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    {onClose && (
                        <button
                            onClick={onClose}
                            aria-label="Close"
                            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
                        >
                            <FaTimes className="w-5 h-5" />
                        </button>
                    )}

                    {/* Screening Disclaimer Banner */}
                    <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-3 flex items-center justify-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                        <FaInfoCircle className="w-4 h-4 flex-shrink-0" />
                        <span>This is a screening tool, not a diagnosis.</span>
                    </div>

                    {isArabic && (
                        <div className="bg-blue-50 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-900/60 px-6 py-2.5 flex items-center justify-center gap-2 text-xs font-semibold text-blue-800 dark:text-blue-200 text-center">
                            <FaInfoCircle className="w-3.5 h-3.5 flex-shrink-0 text-blue-600" />
                            <span>Arabic version of this questionnaire is not yet clinically validated; showing the English version.</span>
                        </div>
                    )}

                    <div className="p-6 md:p-8 space-y-6">
                        <div className="text-center">
                            <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4">
                                <FaShieldAlt className="w-7 h-7" />
                            </div>
                            <h2 id="questionnaire-intro-title" className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                {isTeacher ? 'Staff Wellbeing Check-In' : 'Student Wellbeing Check-In'}
                            </h2>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                                {isTeacher
                                    ? 'Confidential, evidence-based screening to assist educational staff in tracking cognitive fatigue, stress, and wellbeing over time.'
                                    : `Welcome, ${user?.name || 'Student'}. This validated check-in helps you reflect on your emotional balance and access campus support if needed.`}
                            </p>
                        </div>

                        {/* Choose an Instrument */}
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                Choose Clinical Instrument
                            </label>
                            <div className="grid gap-3 sm:grid-cols-3">
                                {Object.keys(INSTRUMENTS).map((id) => {
                                    const inst = INSTRUMENTS[id];
                                    const isSelected = selectedInstrument === id;
                                    return (
                                        <button
                                            key={id}
                                            type="button"
                                            onClick={() => setSelectedInstrument(id)}
                                            className={`p-3.5 rounded-2xl border text-left transition-all ${
                                                isSelected
                                                    ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 ring-2 ring-indigo-500/20 shadow-sm'
                                                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                                            }`}
                                        >
                                            <div className="font-bold text-sm">{id}</div>
                                            <div className="text-xs opacity-75 mt-0.5 line-clamp-2">
                                                {inst.name}
                                            </div>
                                            <div className="mt-2 text-[11px] font-medium text-slate-400">
                                                {inst.items.length} questions (~2 min)
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Principles */}
                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                            <div className="flex items-center gap-2">
                                <FaCheckCircle className="text-emerald-500" />
                                <span>Published standard English wording &amp; validated clinical scoring.</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <FaCheckCircle className="text-emerald-500" />
                                <span>Immutable submission history to track longitudinal change over time.</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <FaCheckCircle className="text-emerald-500" />
                                <span>Zero composite grading; academic marks are never part of wellbeing scores.</span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
                        >
                            <span>Begin {selectedInstrument}</span>
                            <FaArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // ── STEP 1..N: QUESTION STEPPER ──────────────────────────────────────────────
    return (
        <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="questionnaire-step-title"
        >
            <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                {/* Screening Disclaimer Banner */}
                <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-2.5 flex items-center justify-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                    <FaInfoCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>This is a screening tool, not a diagnosis.</span>
                </div>

                {isArabic && (
                    <div className="bg-blue-50 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-900/60 px-6 py-2.5 flex items-center justify-center gap-2 text-xs font-semibold text-blue-800 dark:text-blue-200 text-center">
                        <FaInfoCircle className="w-3.5 h-3.5 flex-shrink-0 text-blue-600" />
                        <span>Arabic version of this questionnaire is not yet clinically validated; showing the English version.</span>
                    </div>
                )}

                {/* Progress bar */}
                <div className="h-2 bg-slate-100 dark:bg-slate-800">
                    <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <div className="p-6 md:p-8 space-y-6">
                    {/* Step indicator */}
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                        <span>
                            {selectedInstrument} &bull; Question {step} of {totalQuestions}
                        </span>
                        <span>{progress}% complete</span>
                    </div>

                    {/* Question Prompt */}
                    <div>
                        <span className="text-xs uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-bold block mb-1">
                            Over the last 2 weeks:
                        </span>
                        <h3 id="questionnaire-step-title" className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                            {currentItem?.text}
                        </h3>
                    </div>

                    {/* Safety notice for PHQ-9 item 9 */}
                    {selectedInstrument === 'PHQ-9' && currentItem?.id === 9 && (
                        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
                            <FaExclamationCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                            <span>
                                This question supports clinical safety. Responses indicating distress immediately connect you to supportive human counseling resources.
                            </span>
                        </div>
                    )}

                    {/* Large Touch Target Options (Radio Group) */}
                    <div
                        role="radiogroup"
                        aria-label={`Options for question ${step}`}
                        className="space-y-3"
                    >
                        {instConfig.options.map((option) => {
                            const isSelected = answers[currentItem.id] === option.value;
                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={isSelected}
                                    onClick={() => handleSelectOption(option.value)}
                                    className={`w-full min-h-[52px] p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                                        isSelected
                                            ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-100 ring-2 ring-indigo-500/20 font-semibold shadow-sm'
                                            : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 font-medium'
                                    }`}
                                >
                                    <span className="text-sm">{option.label}</span>
                                    <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center border text-xs font-bold transition-all ${
                                            isSelected
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : 'border-slate-300 dark:border-slate-600 text-slate-400'
                                        }`}
                                    >
                                        {option.value}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {error && (
                        <p className="text-xs text-rose-500 font-medium">{error}</p>
                    )}

                    {/* Stepper Controls */}
                    <div className="pt-2 flex items-center gap-3">
                        <button
                            type="button"
                            onClick={handleBack}
                            className="px-5 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition-colors flex items-center gap-2"
                        >
                            <FaArrowLeft className="w-3.5 h-3.5" />
                            <span>Back</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleNext}
                            disabled={!hasCurrentAnswer || loading}
                            className="flex-1 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold transition-all shadow-md flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <FaSpinner className="w-4 h-4 animate-spin" />
                                    <span>Processing &amp; Scoring...</span>
                                </>
                            ) : step === totalQuestions ? (
                                <>
                                    <span>Complete Assessment</span>
                                    <FaCheckCircle className="w-4 h-4" />
                                </>
                            ) : (
                                <>
                                    <span>Next</span>
                                    <FaArrowRight className="w-3.5 h-3.5" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
