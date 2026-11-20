'use client';

import React, { useState } from 'react';
import {
    FaUserCircle,
    FaClock,
    FaCheck,
    FaCalendarCheck,
    FaUserCheck,
    FaExclamationTriangle,
    FaSpinner,
    FaTimes,
    FaArrowRight,
} from 'react-icons/fa';

const STATUS_COLUMNS = [
    { id: 'recommended', label: 'Recommended', color: 'border-amber-300 bg-amber-50/40 text-amber-800' },
    { id: 'accepted', label: 'Accepted by Student', color: 'border-blue-300 bg-blue-50/40 text-blue-800' },
    { id: 'booked', label: 'Session Booked', color: 'border-indigo-300 bg-indigo-50/40 text-indigo-800' },
    { id: 'attended', label: 'Attended (Follow-up due)', color: 'border-purple-300 bg-purple-50/40 text-purple-800' },
    { id: 'followup_done', label: 'Completed', color: 'border-emerald-300 bg-emerald-50/40 text-emerald-800' },
];

export default function CounselorReferralBoard({ referrals = [], onTransitionSuccess }) {
    const [actionLoadingId, setActionLoadingId] = useState(null);
    const [activeModalReferral, setActiveModalReferral] = useState(null);
    const [outcomeNote, setOutcomeNote] = useState('');
    const [targetTransitionStatus, setTargetTransitionStatus] = useState('');

    const handleTransition = async (referralId, newStatus, note = '') => {
        setActionLoadingId(referralId);
        try {
            const res = await fetch('/api/referral/transition', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    referralId,
                    newStatus,
                    note,
                    outcomeNote: note || undefined,
                }),
            });

            if (res.ok) {
                if (onTransitionSuccess) onTransitionSuccess();
                setActiveModalReferral(null);
                setOutcomeNote('');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to transition referral.');
            }
        } catch (err) {
            console.error('Transition error:', err);
            alert('Network error while updating referral.');
        } finally {
            setActionLoadingId(null);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-2">
                <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <FaCalendarCheck className="text-indigo-600" />
                        <span>Referral Lifecycle &amp; Conversion Board</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Track stepped-care referral progression across SLA milestones. Identity is pseudonymous unless student consented.
                    </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="text-slate-500 font-medium">Overdue milestone flag</span>
                </div>
            </div>

            {/* Kanban Columns */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 min-h-[420px] overflow-x-auto pb-4">
                {STATUS_COLUMNS.map((col) => {
                    const colReferrals = (referrals || []).filter((r) => r.status === col.id);

                    return (
                        <div
                            key={col.id}
                            className="bg-slate-50/70 dark:bg-slate-850 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col min-w-[220px]"
                        >
                            {/* Column Header */}
                            <div className="p-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                    {col.label}
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                    {colReferrals.length}
                                </span>
                            </div>

                            {/* Column Cards */}
                            <div className="p-2 space-y-2.5 flex-1 overflow-y-auto">
                                {colReferrals.length === 0 ? (
                                    <div className="text-center py-8 text-xs text-slate-400 italic">
                                        No referrals in this stage.
                                    </div>
                                ) : (
                                    colReferrals.map((ref) => {
                                        const isActionLoading = actionLoadingId === ref._id;

                                        return (
                                            <div
                                                key={ref._id}
                                                className={`p-3.5 rounded-xl border bg-white dark:bg-slate-800 shadow-sm transition-all space-y-2.5 ${
                                                    ref.isOverdue
                                                        ? 'border-rose-400 dark:border-rose-700 ring-1 ring-rose-400/40'
                                                        : 'border-slate-200 dark:border-slate-700'
                                                }`}
                                            >
                                                {/* Card Header & Overdue Chip */}
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                                                            Tier {ref.tier}
                                                        </span>
                                                        <h5 className="font-bold text-xs text-slate-900 dark:text-slate-100 mt-1 leading-snug">
                                                            {ref.displayName}
                                                        </h5>
                                                        <p className="text-[10px] text-slate-400 font-mono">
                                                            {ref.displayIdentifier}
                                                        </p>
                                                    </div>
                                                    {ref.isOverdue && (
                                                        <span className="px-1.5 py-0.5 rounded text-[10px] font-black uppercase bg-rose-600 text-white flex-shrink-0 animate-pulse">
                                                            Overdue
                                                        </span>
                                                    )}
                                                </div>

                                                <p className="text-xs font-medium text-slate-700 dark:text-slate-300 line-clamp-2">
                                                    {ref.serviceName}
                                                </p>

                                                {/* Target Due Date */}
                                                {ref.dueAt && (
                                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                                                        <FaClock size={10} />
                                                        <span>Due: {new Date(ref.dueAt).toLocaleDateString()}</span>
                                                    </div>
                                                )}

                                                {/* Second-Visit Symptom Change */}
                                                {ref.symptomChange && (
                                                    <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-[10px] text-emerald-800 dark:text-emerald-200 font-semibold">
                                                        Outcome: {ref.symptomChange.text}
                                                    </div>
                                                )}

                                                {/* Transition Action Buttons */}
                                                <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex flex-wrap gap-1.5">
                                                    {ref.status === 'recommended' && (
                                                        <button
                                                            disabled={isActionLoading}
                                                            onClick={() => handleTransition(ref._id, 'accepted', 'Counselor accepted referral on behalf of student.')}
                                                            className="flex-1 py-1 px-2 rounded-lg text-[10px] font-bold bg-blue-600 hover:bg-blue-700 text-white transition-all text-center"
                                                        >
                                                            Accept
                                                        </button>
                                                    )}

                                                    {ref.status === 'accepted' && (
                                                        <button
                                                            disabled={isActionLoading}
                                                            onClick={() => handleTransition(ref._id, 'booked', 'Clinical intake consultation scheduled.')}
                                                            className="flex-1 py-1 px-2 rounded-lg text-[10px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-all text-center"
                                                        >
                                                            Book Session
                                                        </button>
                                                    )}

                                                    {ref.status === 'booked' && (
                                                        <>
                                                            <button
                                                                disabled={isActionLoading}
                                                                onClick={() => handleTransition(ref._id, 'attended', 'Student attended clinical consultation.')}
                                                                className="flex-1 py-1 px-2 rounded-lg text-[10px] font-bold bg-purple-600 hover:bg-purple-700 text-white transition-all text-center"
                                                            >
                                                                Mark Attended
                                                            </button>
                                                            <button
                                                                disabled={isActionLoading}
                                                                onClick={() => handleTransition(ref._id, 'no_show', 'Student did not appear for scheduled session.')}
                                                                className="py-1 px-2 rounded-lg text-[10px] font-bold border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                                                            >
                                                                No-Show
                                                            </button>
                                                        </>
                                                    )}

                                                    {ref.status === 'attended' && (
                                                        <button
                                                            disabled={isActionLoading}
                                                            onClick={() => {
                                                                setActiveModalReferral(ref);
                                                                setTargetTransitionStatus('followup_done');
                                                                setOutcomeNote('');
                                                            }}
                                                            className="flex-1 py-1 px-2 rounded-lg text-[10px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all text-center"
                                                        >
                                                            Complete Follow-Up
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Note Entry Modal for Clinical Outcome */}
            {activeModalReferral && (
                <div
                    className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                                Document Referral Clinical Outcome
                            </h4>
                            <button
                                onClick={() => setActiveModalReferral(null)}
                                className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                                Clinical Follow-Up Note &amp; Summary
                            </label>
                            <textarea
                                rows={3}
                                value={outcomeNote}
                                onChange={(e) => setOutcomeNote(e.target.value)}
                                placeholder="Note therapeutic interventions, student feedback, or care plan continuation..."
                                className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-indigo-500"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setActiveModalReferral(null)}
                                className="px-3 py-1.5 rounded-xl border text-xs font-semibold"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => handleTransition(activeModalReferral._id, targetTransitionStatus, outcomeNote)}
                                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow"
                            >
                                Finalize &amp; Close Referral
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
