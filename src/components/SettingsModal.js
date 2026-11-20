'use client';

import React, { useState, useEffect } from 'react';
import {
    FaTimes,
    FaShieldAlt,
    FaDownload,
    FaTrashAlt,
    FaCheck,
    FaSpinner,
    FaExclamationTriangle,
    FaUserCheck,
} from 'react-icons/fa';

export default function SettingsModal({ isOpen, onClose, user, onConsentUpdated }) {
    const [consent, setConsent] = useState({
        shareWithCounselor: false,
        shareAnonymisedStats: false,
        shareCareSummary: false,
    });
    const [demographics, setDemographics] = useState({
        ageBand: 'Prefer not to say',
        gender: 'Prefer not to say',
        nationality: 'Prefer not to say',
        language: 'Prefer not to say',
    });
    const [activeSubTab, setActiveSubTab] = useState('consent'); // 'consent' | 'demographics' | 'discreet' | 'data'
    const [discreetMode, setDiscreetMode] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [deleteInput, setDeleteInput] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const isDiscreet = localStorage.getItem('sukrit_discreet') === 'true';
            setDiscreetMode(isDiscreet);
            if (isDiscreet) {
                document.title = 'Sukrit Portal - Student Academic Services';
            }
        }
    }, []);

    useEffect(() => {
        if (user) {
            setConsent({
                shareWithCounselor: Boolean(user.consent?.shareWithCounselor),
                shareAnonymisedStats: Boolean(user.consent?.shareAnonymisedStats),
                shareCareSummary: Boolean(user.consent?.shareCareSummary),
            });
            setDemographics({
                ageBand: user.demographics?.ageBand || 'Prefer not to say',
                gender: user.demographics?.gender || 'Prefer not to say',
                nationality: user.demographics?.nationality || 'Prefer not to say',
                language: user.demographics?.language || 'Prefer not to say',
            });
        }
    }, [user]);

    if (!isOpen) return null;

    const handleToggle = (key) => {
        setConsent((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSaveConsent = async () => {
        setSaving(true);
        setMessage('');

        try {
            const res = await fetch('/api/user/consent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    consent,
                    demographics,
                }),
            });

            const data = await res.json();
            if (res.ok) {
                setMessage('Privacy preferences successfully saved.');
                if (onConsentUpdated) onConsentUpdated(data);
            } else {
                setMessage(data.error || 'Failed to save settings.');
            }
        } catch {
            setMessage('Network error updating settings.');
        } finally {
            setSaving(false);
        }
    };

    const handleExportData = () => {
        window.location.href = '/api/user/export-data';
    };

    const handleDeleteData = async (e) => {
        e.preventDefault();
        if (deleteInput !== 'DELETE') {
            setDeleteError('You must type DELETE in all capital letters to confirm.');
            return;
        }

        setDeleting(true);
        setDeleteError('');

        try {
            const res = await fetch('/api/user/delete-data', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ confirmation: 'DELETE' }),
            });

            const data = await res.json();
            if (res.ok) {
                alert('Your personal clinical data has been permanently erased.');
                window.location.reload();
            } else {
                setDeleteError(data.error || 'Failed to delete data.');
            }
        } catch {
            setDeleteError('Network error while processing deletion.');
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-modal-title"
        >
            <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center">
                            <FaShieldAlt className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 id="settings-modal-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                Privacy, Consent &amp; Data Rights
                            </h2>
                            <p className="text-xs text-slate-500">
                                Revocable anytime &bull; Governed under Abu Dhabi DoH Standards
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-600 rounded-full"
                    >
                        <FaTimes className="w-5 h-5" />
                    </button>
                </div>

                {/* Subtabs */}
                <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold px-6 bg-white dark:bg-slate-900">
                    <button
                        onClick={() => setActiveSubTab('consent')}
                        className={`py-3 px-4 border-b-2 transition-colors ${
                            activeSubTab === 'consent'
                                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Consent Toggles
                    </button>
                    <button
                        onClick={() => setActiveSubTab('demographics')}
                        className={`py-3 px-4 border-b-2 transition-colors ${
                            activeSubTab === 'demographics'
                                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Demographics
                    </button>
                    <button
                        onClick={() => setActiveSubTab('discreet')}
                        className={`py-3 px-4 border-b-2 transition-colors ${
                            activeSubTab === 'discreet'
                                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Discreet Mode
                    </button>
                    <button
                        onClick={() => setActiveSubTab('data')}
                        className={`py-3 px-4 border-b-2 transition-colors ${
                            activeSubTab === 'data'
                                ? 'border-rose-600 text-rose-600 dark:text-rose-400'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Export &amp; Erasure
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 md:p-8 space-y-6 max-h-[65vh] overflow-y-auto">
                    {/* --- SUBTAB 1: CONSENT --- */}
                    {activeSubTab === 'consent' && (
                        <div className="space-y-4">
                            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                                You can grant or revoke sharing at any time. When you turn a toggle OFF, access is immediately blocked on all counselor and institutional views.
                            </div>

                            {/* Toggle 1 */}
                            <div
                                onClick={() => handleToggle('shareWithCounselor')}
                                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/20"
                            >
                                <div>
                                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                        Share with Campus Counselors
                                    </h4>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        When active, your campus counselor can view your longitudinal PHQ-9, GAD-7, and WHO-5 scores.
                                    </p>
                                </div>
                                <div
                                    className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                                        consent.shareWithCounselor ? 'bg-indigo-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                                    }`}
                                >
                                    <div className="w-4 h-4 rounded-full bg-white shadow-md" />
                                </div>
                            </div>

                            {/* Toggle 2 */}
                            <div
                                onClick={() => handleToggle('shareAnonymisedStats')}
                                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/20"
                            >
                                <div>
                                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                        Anonymized Aggregate Research &amp; Governance ($k \ge 10$)
                                    </h4>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Allows anonymous pooling into campus wellbeing summaries. Individual records are never revealed.
                                    </p>
                                </div>
                                <div
                                    className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                                        consent.shareAnonymisedStats ? 'bg-indigo-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                                    }`}
                                >
                                    <div className="w-4 h-4 rounded-full bg-white shadow-md" />
                                </div>
                            </div>

                            {/* Toggle 3 */}
                            <div
                                onClick={() => handleToggle('shareCareSummary')}
                                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/20"
                            >
                                <div>
                                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                        Share Referral Summary with Matched Clinic
                                    </h4>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Attaches your baseline assessment to requested stepped-care referrals to reduce intake burdens.
                                    </p>
                                </div>
                                <div
                                    className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                                        consent.shareCareSummary ? 'bg-indigo-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                                    }`}
                                >
                                    <div className="w-4 h-4 rounded-full bg-white shadow-md" />
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={saving}
                                onClick={handleSaveConsent}
                                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                            >
                                {saving ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                                <span>Save Changes</span>
                            </button>
                        </div>
                    )}

                    {/* --- SUBTAB 2: DEMOGRAPHICS --- */}
                    {activeSubTab === 'demographics' && (
                        <div className="space-y-4">
                            <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 text-xs text-indigo-900 dark:text-indigo-300">
                                Demographics are self-declared, optional, and used solely to evaluate fairness across diverse student populations.
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Age Band</label>
                                    <select
                                        value={demographics.ageBand}
                                        onChange={(e) => setDemographics({ ...demographics, ageBand: e.target.value })}
                                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-none"
                                    >
                                        <option value="Prefer not to say">Prefer not to say</option>
                                        <option value="16-18">16-18</option>
                                        <option value="19-22">19-22</option>
                                        <option value="23-30">23-30</option>
                                        <option value="31-45">31-45</option>
                                        <option value="46+">46+</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Gender</label>
                                    <select
                                        value={demographics.gender}
                                        onChange={(e) => setDemographics({ ...demographics, gender: e.target.value })}
                                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-none"
                                    >
                                        <option value="Prefer not to say">Prefer not to say</option>
                                        <option value="Female">Female</option>
                                        <option value="Male">Male</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Preferred Language</label>
                                    <select
                                        value={demographics.language}
                                        onChange={(e) => setDemographics({ ...demographics, language: e.target.value })}
                                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-none"
                                    >
                                        <option value="Prefer not to say">Prefer not to say</option>
                                        <option value="English">English</option>
                                        <option value="Arabic">Arabic</option>
                                        <option value="Hindi">Hindi</option>
                                        <option value="Urdu">Urdu</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Nationality</label>
                                    <select
                                        value={demographics.nationality}
                                        onChange={(e) => setDemographics({ ...demographics, nationality: e.target.value })}
                                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-none"
                                    >
                                        <option value="Prefer not to say">Prefer not to say</option>
                                        <option value="UAE National">UAE National</option>
                                        <option value="GCC Resident">GCC Resident</option>
                                        <option value="International Student">International Student</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={saving}
                                onClick={handleSaveConsent}
                                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                            >
                                {saving ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                                <span>Save Demographics</span>
                            </button>
                        </div>
                    )}

                    {/* --- SUBTAB: DISCREET MODE --- */}
                    {activeSubTab === 'discreet' && (
                        <div className="space-y-4">
                            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 flex items-start justify-between gap-4">
                                <div>
                                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                                        Neutral Wording &amp; Privacy Tab Title
                                    </h4>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Replaces mental wellness phrasing in page headers, notification popups, and browser tabs with neutral academic portal labels (e.g., &quot;Student Academic Services&quot;) so peers nearby cannot tell you are using wellbeing support.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const next = !discreetMode;
                                        setDiscreetMode(next);
                                        if (typeof window !== 'undefined') {
                                            localStorage.setItem('sukrit_discreet', next ? 'true' : 'false');
                                            document.title = next
                                                ? 'Sukrit Portal - Student Academic Services'
                                                : 'Sukrit - Mental Wellbeing Support';
                                        }
                                        setMessage(next ? 'Discreet Mode enabled (neutral wording active).' : 'Standard wording restored.');
                                    }}
                                    className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                                        discreetMode ? 'bg-purple-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                                    }`}
                                    aria-label="Toggle Discreet Mode"
                                >
                                    <div className="w-4 h-4 rounded-full bg-white shadow-md" />
                                </button>
                            </div>
                            <div className="p-3 bg-purple-50 dark:bg-purple-950/30 rounded-xl border border-purple-100 dark:border-purple-900/40 text-xs text-purple-900 dark:text-purple-200">
                                <strong>Active Setting:</strong> {discreetMode ? 'Discreet mode active. Browser tab and check-in prompts appear as Academic Services.' : 'Standard mode active.'}
                            </div>
                        </div>
                    )}

                    {/* --- SUBTAB 3: EXPORT & DELETE --- */}
                    {activeSubTab === 'data' && (
                        <div className="space-y-6">
                            {/* Export Card */}
                            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-4">
                                <div>
                                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                        <FaDownload className="text-indigo-600" /> Export My Data (JSON)
                                    </h4>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Download a portable copy of all assessments, referrals, demographics, and consent logs held about you.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleExportData}
                                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm"
                                >
                                    Download JSON
                                </button>
                            </div>

                            {/* Permanent Deletion Card */}
                            <div className="p-5 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 space-y-3">
                                <div>
                                    <h4 className="text-sm font-bold text-rose-800 dark:text-rose-200 flex items-center gap-2">
                                        <FaTrashAlt className="text-rose-600" /> Delete My Data &amp; Anonymize
                                    </h4>
                                    <p className="text-xs text-rose-700 dark:text-rose-300 mt-1">
                                        Permanently erases all clinical screening submissions, referrals, and chat dialogues. Demographics and consent logs are wiped. Academic login remains active if currently enrolled.
                                    </p>
                                </div>

                                <form onSubmit={handleDeleteData} className="space-y-3 pt-2">
                                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
                                        Type <span className="font-mono font-bold text-rose-600">DELETE</span> to confirm permanent erasure:
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={deleteInput}
                                            onChange={(e) => setDeleteInput(e.target.value)}
                                            placeholder="DELETE"
                                            className="p-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 text-sm font-mono outline-none focus:ring-1 focus:ring-rose-500 flex-1"
                                        />
                                        <button
                                            type="submit"
                                            disabled={deleteInput !== 'DELETE' || deleting}
                                            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-40"
                                        >
                                            {deleting ? <FaSpinner className="animate-spin" /> : 'Confirm Deletion'}
                                        </button>
                                    </div>
                                    {deleteError && (
                                        <p className="text-xs text-rose-600 font-semibold">{deleteError}</p>
                                    )}
                                </form>
                            </div>
                        </div>
                    )}

                    {message && (
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold text-center">
                            {message}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
