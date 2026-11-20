'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import ChatLayout from '@/components/ChatLayout';
import WellnessGraph from '@/components/WellnessGraph';
import CounselorReferralBoard from '@/components/CounselorReferralBoard';
import SettingsModal from '@/components/SettingsModal';
import ImpactSafetyDashboard from '@/components/ImpactSafetyDashboard';
import {
    FaPaperPlane,
    FaSpinner,
    FaFlag,
    FaCircle,
    FaUserCircle,
    FaStethoscope,
    FaChartLine,
    FaRobot,
    FaExclamationTriangle,
    FaCheck,
    FaTimes,
    FaShieldAlt,
    FaClock,
    FaLock,
    FaUserMd,
} from 'react-icons/fa';

export default function CounselorDashboard() {
    const router = useRouter();

    // --- User State ---
    const [user, setUser] = useState(null);
    const [instituteName, setInstituteName] = useState('Loading...');

    // --- Tabs (Queue, Referrals, Graph, AI) ---
    const [activeTab, setActiveTab] = useState('QUEUE');

    // --- Referrals Board State ---
    const [referralQueue, setReferralQueue] = useState([]);
    const [loadingReferrals, setLoadingReferrals] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    // --- Chat & Data State ---
    const [activeSessions, setActiveSessions] = useState([]);
    const [selectedSession, setSelectedSession] = useState(null);
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [isSending, setIsSending] = useState(false);

    // --- Student Clinical Assessment Data ---
    const [studentAssessments, setStudentAssessments] = useState(null);
    const [loadingAssessments, setLoadingAssessments] = useState(false);

    // --- Urgent Crisis Alerts State ---
    const [crisisAlerts, setCrisisAlerts] = useState([]);
    const [resolvingAlert, setResolvingAlert] = useState(null);
    const [resolutionNote, setResolutionNote] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    // --- Clinical Tools State ---
    const [severity, setSeverity] = useState('Pending');
    const [problemType, setProblemType] = useState('');
    const [isReported, setIsReported] = useState(false);

    // --- AI Assistant State ---
    const [aiMessages, setAiMessages] = useState([
        {
            role: 'assistant',
            content:
                'Hello Doctor. I am your Sukrit Clinical AI Assistant. You can ask me about therapeutic techniques, case conceptualization, psychoeducation, or have me help draft session notes. How can I assist you today?',
        },
    ]);
    const [aiInput, setAiInput] = useState('');
    const [aiLoading, setAiLoading] = useState(false);
    const aiChatEndRef = useRef(null);
    const chatEndRef = useRef(null);

    // 1. Fetch Urgent Crisis Alerts (Polls every 10s)
    const fetchCrisisAlerts = useCallback(async () => {
        try {
            const res = await fetch('/api/crisis/open');
            if (res.ok) {
                const data = await res.json();
                setCrisisAlerts(data.alerts || []);
            }
        } catch (err) {
            console.error('Crisis alerts fetch failed:', err);
        }
    }, []);

    // 2. Fetch Inbox (Patient Queue)
    const fetchActiveSessions = useCallback(async () => {
        try {
            const res = await fetch('/api/chat/inbox');
            if (res.ok) {
                const data = await res.json();
                setActiveSessions(data.sessions || []);
            }
        } catch (err) {
            console.error('Inbox sync failed', err);
        }
    }, []);

    // 2.5 Fetch Referral Queue (Care Transitions)
    const fetchReferralQueue = useCallback(async () => {
        try {
            setLoadingReferrals(true);
            const res = await fetch('/api/referral/queue');
            if (res.ok) {
                const data = await res.json();
                setReferralQueue(data.referrals || []);
            }
        } catch (err) {
            console.error('Referral queue load error:', err);
        } finally {
            setLoadingReferrals(false);
        }
    }, []);

    // 3. Auth & Initial Load
    useEffect(() => {
        async function checkAuth() {
            try {
                const res = await fetch('/api/auth/me');
                if (!res.ok) {
                    localStorage.removeItem('staffUser');
                    router.push('/psychologist/login');
                    return;
                }
                const data = await res.json();
                const u = data.user;
                if (!u || u.role !== 'psychologist') {
                    router.push('/psychologist/login');
                    return;
                }

                setUser(u);
                setInstituteName(u.instituteName || 'Sukrit Wellness');
                fetchActiveSessions();
                fetchCrisisAlerts();
                fetchReferralQueue();
            } catch (err) {
                console.error('Psychologist auth check failed:', err);
                router.push('/psychologist/login');
            }
        }
        checkAuth();
    }, [router, fetchActiveSessions, fetchCrisisAlerts, fetchReferralQueue]);

    // 4. Fetch Messages
    const fetchMessages = useCallback(async (sessionId) => {
        if (!sessionId) return;
        try {
            const res = await fetch(`/api/chat/messages?sessionId=${sessionId}`);
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages || []);
            }
        } catch (err) {
            console.error(err);
        }
    }, []);

    // 5. Polling Intervals: Messages (3s), Crisis Alerts (10s)
    useEffect(() => {
        if (!user) return;

        // Poll chat messages & queue
        const chatInterval = setInterval(() => {
            fetchActiveSessions();
            if (selectedSession && activeTab === 'QUEUE') {
                fetchMessages(selectedSession._id);
            }
        }, 3000);

        // Poll urgent crisis alerts every 10s
        const crisisInterval = setInterval(() => {
            fetchCrisisAlerts();
        }, 10000);

        return () => {
            clearInterval(chatInterval);
            clearInterval(crisisInterval);
        };
    }, [user, selectedSession, activeTab, fetchActiveSessions, fetchMessages, fetchCrisisAlerts]);

    // 6. Scroll to Bottom
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, activeTab]);

    useEffect(() => {
        aiChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [aiMessages]);

    // 7. Handle Session Selection & Load Validated Assessments
    const handleSelectSession = async (session) => {
        setSelectedSession(session);
        setSeverity(session.severity || 'Pending');
        setProblemType(session.problemType || '');
        setIsReported(session.isReported || false);
        fetchMessages(session._id);

        const studentId = session.starterId?._id || session.starterId;
        if (studentId) {
            setLoadingAssessments(true);
            try {
                const res = await fetch(`/api/assessment/for-student?studentId=${studentId}`);
                if (res.ok) {
                    const data = await res.json();
                    setStudentAssessments(data);
                } else {
                    const errData = await res.json().catch(() => ({}));
                    setStudentAssessments(errData);
                }
            } catch {
                setStudentAssessments(null);
            } finally {
                setLoadingAssessments(false);
            }
        } else {
            setStudentAssessments(null);
        }
    };

    // 8. Crisis Alert Actions: Acknowledge & Resolve
    const handleAcknowledgeAlert = async (alertId) => {
        setActionLoading(true);
        try {
            const res = await fetch('/api/crisis/acknowledge', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ alertId }),
            });
            if (res.ok) {
                await fetchCrisisAlerts();
            }
        } catch (err) {
            console.error('Failed to acknowledge alert:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleResolveAlert = async (e) => {
        e.preventDefault();
        if (!resolvingAlert || !resolutionNote.trim()) return;
        setActionLoading(true);

        try {
            const res = await fetch('/api/crisis/resolve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    alertId: resolvingAlert._id,
                    resolutionNote: resolutionNote.trim(),
                }),
            });
            if (res.ok) {
                setResolvingAlert(null);
                setResolutionNote('');
                await fetchCrisisAlerts();
            }
        } catch (err) {
            console.error('Failed to resolve alert:', err);
        } finally {
            setActionLoading(false);
        }
    };

    // 9. Update Clinical Case Tags
    const updateTools = async (newSev, newProb, newRep) => {
        if (!selectedSession) return;

        if (newSev) setSeverity(newSev);
        if (newProb) setProblemType(newProb);
        if (newRep !== undefined) setIsReported(newRep);

        try {
            const res = await fetch('/api/chat/session/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId: selectedSession._id,
                    severity: newSev ?? severity,
                    problemType: newProb ?? problemType,
                    isReported: newRep ?? isReported,
                }),
            });

            if (res.ok) {
                fetchActiveSessions();
            }
        } catch (err) {
            console.error('Clinical update failed', err);
        }
    };

    // 10. Send Reply
    const sendMessage = async (e) => {
        e.preventDefault();
        if (!messageInput.trim()) return;
        setIsSending(true);
        try {
            const res = await fetch('/api/chat/send-message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId: selectedSession._id,
                    content: messageInput,
                }),
            });
            if (res.ok) {
                setMessageInput('');
                fetchMessages(selectedSession._id);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsSending(false);
        }
    };

    // 11. AI Send Handler
    const sendAiMessage = async (e) => {
        e.preventDefault();
        if (!aiInput.trim() || aiLoading) return;

        const userMessage = { role: 'user', content: aiInput };
        const updatedMessages = [...aiMessages, userMessage];
        setAiMessages([...updatedMessages, { role: 'assistant', content: null, loading: true }]);
        setAiInput('');
        setAiLoading(true);

        try {
            const res = await fetch('/api/ai-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: updatedMessages.filter((m) => !m.loading),
                }),
            });
            const data = await res.json();
            const reply = data.message || 'Unable to respond. Please try again.';
            setAiMessages((prev) => [
                ...prev.filter((m) => !m.loading),
                { role: 'assistant', content: reply },
            ]);
        } catch {
            setAiMessages((prev) => [
                ...prev.filter((m) => !m.loading),
                { role: 'assistant', content: 'Connection error. Please try again.' },
            ]);
        } finally {
            setAiLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
        } catch (err) {
            console.error('Logout error:', err);
        }
        localStorage.removeItem('staffUser');
        router.push('/psychologist/login');
    };

    if (!user)
        return (
            <div className="p-10 text-center text-purple-600 font-bold animate-pulse">
                Loading Clinical Portal...
            </div>
        );

    return (
        <>
            <SettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                user={user}
                onUserUpdated={(updatedUser) => setUser(updatedUser)}
            />

            <ChatLayout
                role="psychologist"
                user={user}
                instituteId={user.instituteId}
                instituteName={instituteName}
                onLogout={handleLogout}
                onOpenSettings={() => setIsSettingsOpen(true)}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
            >
            {/* === VIEW 1: PATIENT QUEUE, URGENT CRISIS ALERTS & CHAT === */}
            {activeTab === 'QUEUE' && (
                <div className="flex flex-col flex-1 h-full m-4 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden">
                    {/* ── URGENT CRISIS ALERTS BANNER (POLLS EVERY 10S) ── */}
                    {crisisAlerts.length > 0 && (
                        <div className="border-b border-rose-200 dark:border-rose-900/60 bg-rose-50/90 dark:bg-rose-950/40 p-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <span className="flex h-3 w-3 relative">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-600"></span>
                                    </span>
                                    <h3 className="font-black text-rose-900 dark:text-rose-200 text-sm tracking-wide uppercase flex items-center gap-1.5">
                                        <FaExclamationTriangle /> Urgent Crisis Alerts ({crisisAlerts.length})
                                    </h3>
                                </div>
                                <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                                    Polling real-time &bull; Human intervention mandatory
                                </span>
                            </div>

                            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                                {crisisAlerts.map((alert) => {
                                    const isOverdue = alert.isOverdue || alert.escalationLevel === 1;
                                    const studentName = alert.userId?.name || 'Enrolled Student';
                                    const studentUsn = alert.userId?.usn || alert.userId?.email || 'ID Verified';

                                    return (
                                        <div
                                            key={alert._id}
                                            className={`p-3.5 rounded-xl border flex flex-col justify-between transition-all ${
                                                isOverdue
                                                    ? 'bg-rose-600 text-white border-rose-700 shadow-md ring-2 ring-rose-400/50'
                                                    : 'bg-white dark:bg-slate-800 border-rose-200 dark:border-rose-800 text-slate-800 dark:text-slate-100'
                                            }`}
                                        >
                                            <div>
                                                <div className="flex items-center justify-between text-xs mb-1.5">
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                                                            isOverdue
                                                                ? 'bg-white text-rose-700'
                                                                : 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200'
                                                        }`}
                                                    >
                                                        {isOverdue ? 'Overdue — needs human now' : `Source: ${alert.source}`}
                                                    </span>
                                                    <span className="flex items-center gap-1 font-mono text-[11px] opacity-80">
                                                        <FaClock size={10} /> {alert.elapsedMinutes}m ago
                                                    </span>
                                                </div>

                                                <h4 className="font-bold text-sm leading-tight">{studentName}</h4>
                                                <p className="text-xs opacity-80 font-mono mt-0.5">{studentUsn}</p>

                                                {alert.status === 'acknowledged' && (
                                                    <p className={`text-[11px] mt-1 font-medium ${isOverdue ? 'text-rose-100' : 'text-amber-600 dark:text-amber-400'}`}>
                                                        &bull; Acknowledged; pending clinical note
                                                    </p>
                                                )}
                                            </div>

                                            <div className="mt-3 pt-2 border-t border-black/10 dark:border-white/10 flex items-center gap-2">
                                                {alert.status === 'open' && (
                                                    <button
                                                        type="button"
                                                        disabled={actionLoading}
                                                        onClick={() => handleAcknowledgeAlert(alert._id)}
                                                        className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                                                            isOverdue
                                                                ? 'bg-white text-rose-700 hover:bg-rose-50 shadow'
                                                                : 'bg-rose-600 text-white hover:bg-rose-700'
                                                        }`}
                                                    >
                                                        Acknowledge
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    disabled={actionLoading}
                                                    onClick={() => {
                                                        setResolvingAlert(alert);
                                                        setResolutionNote('');
                                                    }}
                                                    className={`py-1.5 px-3 rounded-lg text-xs font-bold border transition-all ${
                                                        isOverdue
                                                            ? 'border-white/80 hover:bg-white/10 text-white'
                                                            : 'border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                                                    }`}
                                                >
                                                    Resolve
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* ── LOWER SECTION: PATIENT LIST & CHAT WORKSPACE ── */}
                    <div className="flex flex-1 min-h-0 overflow-hidden">
                        {/* LEFT: Patient List */}
                        <div className="w-80 bg-gray-50 dark:bg-slate-850 border-r border-gray-200 dark:border-slate-800 flex flex-col">
                            <div className="p-4 border-b border-gray-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                                    Counseling Sessions ({activeSessions.length})
                                </h3>
                            </div>
                            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                {activeSessions.length === 0 && (
                                    <div className="text-center p-8 text-gray-400 text-sm italic">
                                        No active sessions in queue.
                                    </div>
                                )}
                                {activeSessions.map((s) => {
                                    const cs = s.clinicalSummary;
                                    const hasConsent = cs ? cs.consentGranted : true;

                                    return (
                                        <button
                                            key={s._id}
                                            onClick={() => handleSelectSession(s)}
                                            className={`w-full text-left p-3.5 rounded-xl transition-all border flex items-center justify-between ${
                                                selectedSession?._id === s._id
                                                    ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-800 shadow-sm'
                                                    : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 hover:border-gray-300'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                                <div className="relative flex-shrink-0">
                                                    <FaUserCircle className="text-3xl text-gray-300 dark:text-slate-600" />
                                                    {hasConsent && cs?.hasAssessments && (
                                                        <span
                                                            className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${
                                                                cs.tier >= 4
                                                                    ? 'bg-red-500'
                                                                    : cs.tier === 3
                                                                    ? 'bg-orange-500'
                                                                    : cs.tier === 2
                                                                    ? 'bg-yellow-500'
                                                                    : 'bg-emerald-500'
                                                            }`}
                                                        />
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="text-sm font-bold text-gray-800 dark:text-gray-100 truncate">
                                                        {s.isAnonymous ? 'Student (Anonymous)' : s.starterId?.name || 'Student'}
                                                    </div>

                                                    {!hasConsent ? (
                                                        <div className="flex items-center gap-1.5 mt-1">
                                                            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                                                                <FaLock size={8} /> Consent not granted
                                                            </span>
                                                        </div>
                                                    ) : cs?.hasAssessments ? (
                                                        <div className="flex flex-wrap items-center gap-1 mt-1 text-[10px]">
                                                            <span className="font-bold px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                                                                {cs.latestInstrument}: {cs.latestBand}
                                                            </span>
                                                            <span
                                                                className={`font-bold px-1 py-0.5 rounded text-[11px] ${
                                                                    cs.trend === '↑'
                                                                        ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                                                        : cs.trend === '↓'
                                                                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                                                }`}
                                                                title={`Trend: ${cs.trendLabel}`}
                                                            >
                                                                {cs.trend}
                                                            </span>
                                                            <span className="px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold">
                                                                Tier {cs.tier}
                                                            </span>
                                                            {cs.openReferralStatus && (
                                                                <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-medium">
                                                                    Ref: {cs.openReferralStatus}
                                                                </span>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div className="text-[10px] text-slate-400 italic mt-0.5">
                                                            No screenings yet
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* RIGHT: Chat Area & Clinical Context Drawer */}
                        <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 min-w-0">
                            {selectedSession ? (
                                <>
                                    {/* Clinical Tools Bar */}
                                    <div className="p-3 bg-gray-50 dark:bg-slate-850 border-b border-gray-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                Severity:
                                            </span>
                                            {['Low', 'Medium', 'High', 'Critical'].map((lvl) => (
                                                <button
                                                    key={lvl}
                                                    onClick={() => updateTools(lvl, problemType, isReported)}
                                                    className={`text-xs px-2.5 py-1 rounded-full font-bold transition-all ${
                                                        severity === lvl
                                                            ? 'bg-purple-600 text-white shadow-sm'
                                                            : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700 hover:bg-gray-100'
                                                    }`}
                                                >
                                                    {lvl}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <input
                                                value={problemType}
                                                onChange={(e) => setProblemType(e.target.value)}
                                                onBlur={() => updateTools(severity, problemType, isReported)}
                                                placeholder="Tag issue (e.g. Anxiety)"
                                                className="text-xs border border-gray-200 dark:border-slate-700 rounded-lg px-2.5 py-1 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-purple-400"
                                            />
                                            <button
                                                onClick={() => updateTools(severity, problemType, !isReported)}
                                                className={`text-xs px-3 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                                                    isReported
                                                        ? 'bg-red-500 text-white'
                                                        : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-600'
                                                }`}
                                            >
                                                <FaFlag size={10} /> {isReported ? 'Flagged' : 'Flag Case'}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Validated Assessment Clinical Summary Strip */}
                                    {studentAssessments?.consentOptOut ? (
                                        <div className="px-4 py-2.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/40 flex items-center justify-between text-xs text-amber-900 dark:text-amber-200">
                                            <div className="flex items-center gap-2">
                                                <FaLock className="text-amber-600 flex-shrink-0" />
                                                <span>
                                                    Student has not granted consent to share screening assessments. <strong>Consent not granted.</strong>
                                                </span>
                                            </div>
                                            <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">
                                                Institutional Privacy Protected
                                            </span>
                                        </div>
                                    ) : loadingAssessments ? (
                                        <div className="px-4 py-2 bg-indigo-50/50 dark:bg-indigo-950/20 text-xs text-indigo-600 flex items-center gap-2">
                                            <FaSpinner className="animate-spin" size={10} /> Loading clinical screening history...
                                        </div>
                                    ) : studentAssessments && studentAssessments.history?.length > 0 ? (
                                        <div className="px-4 py-2.5 bg-indigo-50/70 dark:bg-indigo-950/30 border-b border-indigo-100 dark:border-indigo-900/40 flex items-center justify-between text-xs text-indigo-900 dark:text-indigo-200">
                                            <div className="flex items-center gap-2">
                                                <FaShieldAlt className="text-indigo-600" />
                                                <span>
                                                    Latest Screening: <strong>{studentAssessments.history[studentAssessments.history.length - 1].instrument}</strong> &bull; Score: {studentAssessments.history[studentAssessments.history.length - 1].totalScore} ({studentAssessments.history[studentAssessments.history.length - 1].band?.label})
                                                </span>
                                            </div>
                                            {studentAssessments.crisisOverrideActive && (
                                                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                                                    Crisis Identity Override
                                                </span>
                                            )}
                                        </div>
                                    ) : null}

                                    {/* Messages */}
                                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50 dark:bg-slate-950">
                                        {messages.map((m) => {
                                            const isMine = m.senderId === user._id;
                                            return (
                                                <div key={m._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                                                    <div
                                                        className={`max-w-[75%] p-3.5 rounded-2xl text-sm shadow-sm leading-relaxed ${
                                                            isMine
                                                                ? 'bg-purple-600 text-white rounded-br-none'
                                                                : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-100 rounded-tl-none'
                                                        }`}
                                                    >
                                                        {m.content}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={chatEndRef} />
                                    </div>

                                    {/* Input */}
                                    <form onSubmit={sendMessage} className="p-4 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 flex gap-3">
                                        <input
                                            value={messageInput}
                                            onChange={(e) => setMessageInput(e.target.value)}
                                            className="flex-1 border dark:border-slate-700 p-3.5 rounded-xl outline-none focus:border-purple-500 bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm"
                                            placeholder="Type clinical consultation message..."
                                            disabled={isSending}
                                        />
                                        <button
                                            type="submit"
                                            className="bg-purple-600 hover:bg-purple-700 text-white px-6 rounded-xl font-bold transition-all disabled:opacity-50"
                                            disabled={!messageInput.trim() || isSending}
                                        >
                                            {isSending ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center text-gray-300">
                                    <FaStethoscope size={48} className="mb-4 opacity-20" />
                                    <h3 className="text-lg font-bold text-gray-400">Clinical Dashboard</h3>
                                    <p className="text-sm">Select a student or teacher from the queue to start consultation.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* === RESOLVE CRISIS ALERT MODAL === */}
            {resolvingAlert && (
                <div
                    className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="resolve-modal-title"
                >
                    <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8">
                        <button
                            onClick={() => setResolvingAlert(null)}
                            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full"
                        >
                            <FaTimes />
                        </button>

                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                                <FaExclamationTriangle />
                            </div>
                            <div>
                                <h3 id="resolve-modal-title" className="font-bold text-lg text-slate-900 dark:text-slate-100">
                                    Resolve Crisis Escalation
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Student: {resolvingAlert.userId?.name || 'Student'} ({resolvingAlert.userId?.usn || 'Campus'})
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleResolveAlert} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                                    Clinical Resolution &amp; Safety Note (Required)
                                </label>
                                <textarea
                                    required
                                    rows={4}
                                    value={resolutionNote}
                                    onChange={(e) => setResolutionNote(e.target.value)}
                                    placeholder="Document clinical outreach, telephone consultation, emergency referral, or safety plan agreed upon..."
                                    className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-purple-500"
                                />
                                <p className="text-[11px] text-slate-400 mt-1">
                                    This note is recorded in the institutional audit log and closes the overdue escalation monitor.
                                </p>
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setResolvingAlert(null)}
                                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!resolutionNote.trim() || actionLoading}
                                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow transition-all disabled:opacity-40 flex items-center gap-1.5"
                                >
                                    {actionLoading ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                                    <span>Confirm Resolution</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* === VIEW 1.5: REFERRAL FOLLOW-UP BOARD (KANBAN) === */}
            {activeTab === 'REFERRALS' && (
                <div className="flex-1 flex flex-col h-full m-4 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                <FaUserMd className="text-purple-600" /> Referral Follow-Up Board (Stepped Care)
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">
                                Close the conversion gap with SLA-based transition tracking. Overdue cases flagged automatically. Pseudonymized unless consent is granted.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={fetchReferralQueue}
                            disabled={loadingReferrals}
                            className="px-3.5 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-bold hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-all flex items-center gap-2"
                        >
                            {loadingReferrals && <FaSpinner className="animate-spin" size={12} />}
                            <span>Refresh Board</span>
                        </button>
                    </div>

                    <div className="flex-1 p-6 overflow-y-auto bg-slate-50/50 dark:bg-slate-950/50">
                        <CounselorReferralBoard
                            referrals={referralQueue}
                            onTransitionSuccess={fetchReferralQueue}
                        />
                    </div>
                </div>
            )}

            {/* === VIEW 2: WELLNESS GRAPH === */}
            {activeTab === 'GRAPH' && (
                <div className="h-full bg-white dark:bg-slate-900 m-4 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-800 p-8 overflow-y-auto">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6 flex items-center gap-2">
                        <FaChartLine className="text-purple-600" /> Patient Wellness Analytics
                    </h2>
                    <WellnessGraph sessions={activeSessions} />
                </div>
            )}

            {/* === VIEW 3: AI ASSISTANT === */}
            {activeTab === 'AI' && (
                <div className="h-full flex flex-col m-4 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow">
                            <FaRobot className="text-white" size={18} />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800 dark:text-gray-100">Sukrit Clinical AI Assistant</h3>
                            <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                                <FaCircle size={6} /> Supporting clinical documentation &amp; therapeutic psychoeducation
                            </span>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-purple-50/20 to-indigo-50/10 dark:from-slate-950 dark:to-slate-900">
                        {aiMessages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.role === 'assistant' && (
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center mr-2 flex-shrink-0 mt-1 shadow">
                                        <FaRobot className="text-white" size={12} />
                                    </div>
                                )}
                                <div
                                    className={`max-w-[75%] p-3.5 rounded-2xl text-sm shadow-sm leading-relaxed whitespace-pre-wrap ${
                                        msg.role === 'user'
                                            ? 'bg-purple-600 text-white rounded-br-none'
                                            : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 text-gray-700 dark:text-slate-100 rounded-tl-none'
                                    }`}
                                >
                                    {msg.loading ? (
                                        <span className="flex items-center gap-1.5 text-gray-400">
                                            <FaSpinner className="animate-spin" size={12} /> Thinking...
                                        </span>
                                    ) : (
                                        msg.content
                                    )}
                                </div>
                            </div>
                        ))}
                        <div ref={aiChatEndRef} />
                    </div>

                    {/* Disclaimer & Input */}
                    <div className="p-4 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 flex-shrink-0 space-y-2">
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                            <FaShieldAlt className="text-purple-600 flex-shrink-0" />
                            <span>
                                Clinical AI assistant is an educational &amp; administrative aid. Clinical decisions remain the sole responsibility of the licensed practitioner.
                            </span>
                        </div>

                        <form onSubmit={sendAiMessage} className="flex gap-3">
                            <input
                                value={aiInput}
                                onChange={(e) => setAiInput(e.target.value)}
                                className="flex-1 border border-gray-200 dark:border-slate-700 p-3.5 rounded-xl outline-none focus:border-purple-500 bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm"
                                placeholder="Ask about therapeutic techniques, case notes, psychoeducation..."
                                disabled={aiLoading}
                            />
                            <button
                                type="submit"
                                className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 shadow-lg shadow-purple-200 dark:shadow-none transition-all flex items-center gap-2"
                                disabled={!aiInput.trim() || aiLoading}
                            >
                                {aiLoading ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* === VIEW 5: IMPACT & SAFETY DASHBOARD === */}
            {activeTab === 'IMPACT_SAFETY' && (
                <div className="flex-1 h-full overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-900">
                    <ImpactSafetyDashboard isPsychologistView={true} />
                </div>
            )}
        </ChatLayout>
        </>
    );
}