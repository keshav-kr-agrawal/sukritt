'use client';

import React, { useState, useEffect } from 'react';
import { FaBook, FaClipboardList, FaSpinner, FaFileMedical } from 'react-icons/fa';
import AssessmentTrends from '@/components/AssessmentTrends';
import SteppedCareCard from '@/components/SteppedCareCard';

const PASS_THRESHOLD = 40;
const ATTEND_WARN = 75;

function pct(a, b) {
    if (a == null || !b) return null;
    return Math.round((a / b) * 100);
}

function Badge({ value, warn }) {
    if (value === null) return <span className="text-gray-300">&mdash;</span>;
    const color = value >= warn ? 'bg-green-100 text-green-700' : value >= 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700';
    return <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${color}`}>{value}%</span>;
}

export default function StudentProfileTab({ user, onRetakeQuiz }) {
    const [records, setRecords] = useState([]);
    const [assessmentHistory, setAssessmentHistory] = useState([]);
    const [referrals, setReferrals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeSem, setActiveSem] = useState(null);

    const fetchHistory = () => {
        fetch('/api/assessment/history')
            .then((r) => r.json())
            .then((d) => {
                if (d.history) setAssessmentHistory(d.history);
            })
            .catch((err) => console.error('Failed to load assessment history:', err));
    };

    const fetchReferrals = () => {
        fetch('/api/referral/mine')
            .then((r) => r.json())
            .then((d) => {
                if (d.referrals) setReferrals(d.referrals);
            })
            .catch((err) => console.error('Failed to load referrals:', err));
    };

    useEffect(() => {
        if (!user?._id) return;
        fetchHistory();
        fetchReferrals();

        fetch(`/api/student/academic?studentId=${user._id}`)
            .then((r) => r.json())
            .then((d) => {
                const recs = d.records || [];
                setRecords(recs);
                if (recs.length) setActiveSem(recs[recs.length - 1].semester);
            })
            .finally(() => setLoading(false));
    }, [user?._id]);

    const currentRecord = records.find((r) => r.semester === activeSem);

    return (
        <div className="flex flex-col h-full overflow-y-auto bg-gray-50 dark:bg-slate-950">
            {/* Header card */}
            <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 text-white p-6 flex-shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl font-black shadow-lg">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold">{user?.name}</h2>
                        <p className="text-sm opacity-80 font-mono mt-0.5">{user?.usn}</p>
                        <div className="flex gap-2 mt-2">
                            <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm">Student</span>
                            <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm">
                                {user?.instituteName || 'Campus'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-6 space-y-8 max-w-6xl w-full mx-auto">
                {/* ── Stepped Care & Support Plan Section ── */}
                <section>
                    <SteppedCareCard
                        user={user}
                        assessments={assessmentHistory}
                        activeReferrals={referrals}
                        onReferralCreated={() => fetchReferrals()}
                    />
                </section>

                {/* ── Validated Clinical Wellbeing Section ── */}
                <section>
                    <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                Longitudinal Wellbeing Trends (Validated Screenings)
                            </h3>
                            <p className="text-xs text-slate-500">
                                Track evidence-based mental wellbeing across PHQ-9, GAD-7, and WHO-5 instruments.
                            </p>
                        </div>
                        <a
                            href="/student/care-summary"
                            className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-all flex items-center gap-2 self-start sm:self-auto shadow-sm"
                        >
                            <FaFileMedical />
                            <span>Export Care Summary (PDF)</span>
                        </a>
                    </div>

                    <AssessmentTrends
                        history={assessmentHistory}
                        onTakeAssessment={() => {
                            if (onRetakeQuiz) onRetakeQuiz();
                        }}
                    />
                </section>

                {/* ── Separate Academic & Attendance Context (Never part of risk score) ── */}
                <section className="pt-4 border-t border-slate-200 dark:border-slate-800">
                    <div className="mb-4">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                            Academic &amp; Attendance Context
                        </h3>
                        <p className="text-xs text-slate-500">
                            Academic records are provided for personal context only and are never factored into mental wellbeing screening scores.
                        </p>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center h-32 text-gray-400">
                            <FaSpinner className="animate-spin mr-2" /> Loading academic context&hellip;
                        </div>
                    ) : records.length === 0 ? (
                        <div className="text-center py-12 text-gray-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                            <FaBook size={40} className="mx-auto mb-3 opacity-25" />
                            <h4 className="text-sm font-semibold text-gray-500">No academic context uploaded</h4>
                            <p className="text-xs mt-1">Your institute has not uploaded course marks or attendance for this period.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Semester tabs */}
                            <div className="flex gap-2 flex-wrap">
                                {records.map((r) => (
                                    <button
                                        key={r.semester}
                                        onClick={() => setActiveSem(r.semester)}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                                            activeSem === r.semester
                                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                                : 'bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-800 hover:border-indigo-300'
                                        }`}
                                    >
                                        Sem {r.semester}
                                        <span className="ml-1 text-[11px] opacity-70">({r.academicYear})</span>
                                    </button>
                                ))}
                            </div>

                            {currentRecord && (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Marks card */}
                                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                                        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-indigo-50/50 dark:bg-indigo-950/20">
                                            <FaBook className="text-indigo-500" />
                                            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                                                Marks &mdash; Semester {currentRecord.semester}
                                            </h4>
                                        </div>
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] text-gray-500 uppercase bg-gray-50 dark:bg-slate-800/40">
                                                    <th className="p-3 text-left">Subject</th>
                                                    <th className="p-3 text-center">Score</th>
                                                    <th className="p-3 text-center">Result</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                                                {currentRecord.subjects
                                                    .filter((s) => s.marksObtained != null)
                                                    .map((sub, i) => {
                                                        const p = pct(sub.marksObtained, sub.maxMarks);
                                                        return (
                                                            <tr key={i} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30">
                                                                <td className="p-3 font-medium text-slate-800 dark:text-slate-200 text-xs">{sub.name}</td>
                                                                <td className="p-3 text-center text-slate-600 dark:text-slate-400 text-xs">
                                                                    {sub.marksObtained}<span className="text-gray-400">/{sub.maxMarks}</span>
                                                                </td>
                                                                <td className="p-3 text-center">
                                                                    <Badge value={p} warn={PASS_THRESHOLD} />
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                {currentRecord.subjects.filter((s) => s.marksObtained != null).length === 0 && (
                                                    <tr>
                                                        <td colSpan={3} className="p-6 text-center text-gray-400 text-xs">
                                                            Marks not uploaded yet.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Attendance card */}
                                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                                        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-purple-50/50 dark:bg-purple-950/20">
                                            <FaClipboardList className="text-purple-500" />
                                            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                                                Attendance &mdash; Semester {currentRecord.semester}
                                            </h4>
                                        </div>
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] text-gray-500 uppercase bg-gray-50 dark:bg-slate-800/40">
                                                    <th className="p-3 text-left">Subject</th>
                                                    <th className="p-3 text-center">Classes</th>
                                                    <th className="p-3 text-center">Attendance</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                                                {currentRecord.subjects
                                                    .filter((s) => s.attendanceTotal != null)
                                                    .map((sub, i) => {
                                                        const p = pct(sub.attendancePresent, sub.attendanceTotal);
                                                        return (
                                                            <tr key={i} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30">
                                                                <td className="p-3 font-medium text-slate-800 dark:text-slate-200 text-xs">{sub.name}</td>
                                                                <td className="p-3 text-center text-slate-600 dark:text-slate-400 text-xs">
                                                                    {sub.attendancePresent}<span className="text-gray-400">/{sub.attendanceTotal}</span>
                                                                </td>
                                                                <td className="p-3 text-center">
                                                                    <Badge value={p} warn={ATTEND_WARN} />
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                {currentRecord.subjects.filter((s) => s.attendanceTotal != null).length === 0 && (
                                                    <tr>
                                                        <td colSpan={3} className="p-6 text-center text-gray-400 text-xs">
                                                            Attendance not uploaded yet.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
