'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import ChatLayout from '@/components/ChatLayout';
import AssessmentTrends from '@/components/AssessmentTrends';
import SteppedCareCard from '@/components/SteppedCareCard';
import RiskQuestionnaire from '@/components/RiskQuestionnaire';
import EmergencyModal from '@/components/EmergencyModal';
import ConsentModal from '@/components/ConsentModal';
import SettingsModal from '@/components/SettingsModal';
import { FaPaperPlane, FaUserMd, FaRobot, FaSpinner, FaChalkboardTeacher, FaShieldAlt, FaCircle } from 'react-icons/fa';

export default function TeacherChatPage() {
    const router = useRouter();

    // --- User State ---
    const [user, setUser] = useState(null);
    const [instituteName, setInstituteName] = useState('Loading...');

    // --- Tabs ---
    const [activeTab, setActiveTab] = useState('AI');

    // --- CHAT STATE ---
    const [counselors, setCounselors] = useState([]);
    const [activeSession, setActiveSession] = useState(null);
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [referrals, setReferrals] = useState([]);

    // AI Chat state
    const [aiMessages, setAiMessages] = useState([
        { role: 'assistant', content: "Hello! Teaching can be incredibly rewarding yet demanding. I'm here to support your well-being. How are you feeling today? 😊" }
    ]);
    const [aiInput, setAiInput] = useState('');
    const [aiLoading, setAiLoading] = useState(false);
    const aiChatEndRef = useRef(null);
    const chatEndRef = useRef(null);

    // Wellbeing & Assessment state
    const [assessmentHistory, setAssessmentHistory] = useState([]);
    const [showQuiz, setShowQuiz] = useState(false);
    const [showEmergencyModal, setShowEmergencyModal] = useState(false);

    const fetchAssessmentHistory = () => {
        fetch('/api/assessment/history')
            .then(r => r.json())
            .then(d => {
                if (d.history) setAssessmentHistory(d.history);
            })
            .catch(err => console.error('Teacher assessment history error:', err));
    };

    const fetchReferrals = () => {
        fetch('/api/referral/mine')
            .then(r => r.json())
            .then(d => {
                if (d.referrals) setReferrals(d.referrals);
            })
            .catch(err => console.error('Teacher referral fetch error:', err));
    };

    // 1. Auth Check & Load Data via HTTP-only Cookie /api/auth/me
    useEffect(() => {
        async function checkAuth() {
            try {
                const res = await fetch('/api/auth/me');
                if (!res.ok) {
                    localStorage.removeItem('staffUser');
                    router.push('/teacher/login');
                    return;
                }
                const data = await res.json();
                const u = data.user;
                if (!u || u.role !== 'teacher') {
                    router.push('/teacher/login');
                    return;
                }

                setUser(u);
                setInstituteName(u.instituteName || 'Staff Portal');

                // Fetch Counselors for this institute
                fetch('/api/institute/counselors')
                    .then(res => res.json())
                    .then(data => setCounselors(data.counselors || []))
                    .catch(err => console.error('Counselor load error:', err));

                fetchAssessmentHistory();
                fetchReferrals();
            } catch (err) {
                console.error('Teacher auth check failed:', err);
                router.push('/teacher/login');
            }
        }
        checkAuth();
    }, [router]);

    // 2. Fetch Messages
    const fetchMessages = useCallback(async (sessionId) => {
        if (!sessionId) return;
        try {
            const res = await fetch(`/api/chat/messages?sessionId=${sessionId}`);
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages || []);
            }
        } catch (err) { console.error(err); }
    }, []);

    // 3. Auto-Polling
    useEffect(() => {
        if (!activeSession) return;
        fetchMessages(activeSession._id);
        const interval = setInterval(() => {
            fetchMessages(activeSession._id);
        }, 3000);
        return () => clearInterval(interval);
    }, [activeSession, fetchMessages]);

    // 4. Scroll to Bottom
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, activeTab]);

    useEffect(() => {
        aiChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [aiMessages]);

    // 5. Start Chat with Counselor
    const handleStartChat = async (targetCounselor) => {
        const cId = targetCounselor.id || targetCounselor._id;

        if (!cId) {
            alert('Error: Invalid Counselor ID.');
            return;
        }

        try {
            const res = await fetch('/api/chat/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    counselorId: cId 
                }),
            });

            const data = await res.json();
            if (res.ok) {
                setActiveSession(data.session);
                fetchMessages(data.session._id);
            } else {
                alert('Could not start chat: ' + (data.message || 'Unknown error'));
            }
        } catch (err) { console.error('Start chat error', err); }
    };

    // 6. Send Message
    const sendMessage = async (e) => {
        e.preventDefault();
        if (!messageInput.trim()) return;
        setIsSending(true);

        try {
            if (activeTab === 'COUNSELOR' && activeSession) {
                const res = await fetch('/api/chat/send-message', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        sessionId: activeSession._id, 
                        content: messageInput 
                    }),
                });
                if (res.ok) {
                    setMessageInput('');
                    fetchMessages(activeSession._id);
                }
            }
        } catch (err) { console.error(err); }
        finally { setIsSending(false); }
    };

    // 7. AI Send Handler with Deterministic Crisis Intercept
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
                    messages: updatedMessages.filter(m => !m.loading),
                }),
            });
            const data = await res.json();

            if (data.crisis) {
                setShowEmergencyModal(true);
            }

            const reply = data.message || 'I am here to support your workload and wellbeing. What is on your mind?';
            setAiMessages(prev => [
                ...prev.filter(m => !m.loading),
                { role: 'assistant', content: reply }
            ]);
        } catch {
            setAiMessages(prev => [
                ...prev.filter(m => !m.loading),
                { role: 'assistant', content: 'Connection error. Please check your internet or reach out to campus staff counseling.' }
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
        router.push('/teacher/login');
    };

    if (!user) return <div className="p-10 text-center text-teal-600 font-bold animate-pulse">Loading Teacher Portal...</div>;

    return (
        <>
            {showQuiz && (
                <RiskQuestionnaire
                    user={user}
                    onComplete={(assessment) => {
                        setShowQuiz(false);
                        fetchAssessmentHistory();
                        if (assessment?.item9Value >= 1) {
                            setShowEmergencyModal(true);
                        }
                    }}
                    onClose={() => setShowQuiz(false)}
                    onOpenCounselorChat={() => {
                        setShowQuiz(false);
                        setActiveTab('COUNSELOR');
                    }}
                />
            )}

            {/* Mandatory Full-Screen Consent Flow on first login */}
            {user && !user.consentCompleted && (
                <ConsentModal
                    isOpen={true}
                    user={user}
                    onConsentSaved={(updatedUser) => {
                        setUser(updatedUser);
                    }}
                />
            )}

            <SettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                user={user}
                onUserUpdated={(updatedUser) => setUser(updatedUser)}
            />

            <EmergencyModal
                isOpen={showEmergencyModal}
                onClose={() => setShowEmergencyModal(false)}
                onOpenCounselorChat={() => {
                    setShowEmergencyModal(false);
                    setActiveTab('COUNSELOR');
                }}
            />

            <ChatLayout 
                role="teacher" 
                user={user} 
                instituteId={user.instituteId} 
                instituteName={instituteName} 
                onLogout={handleLogout}
                onOpenSettings={() => setIsSettingsOpen(true)}
                activeTab={activeTab} 
                setActiveTab={setActiveTab}
            >
                {/* --- TAB 1: AI SELF-CARE --- */}
                {activeTab === 'AI' && (
                    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
                        {/* Header */}
                        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex-shrink-0">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center shadow">
                                <FaRobot className="text-white" size={18} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 dark:text-gray-100">Staff Wellness AI</h3>
                                <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                                    <FaCircle size={6} /> Active &bull; Staff Self-Care Companion
                                </span>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-teal-50/20 to-emerald-50/10 dark:from-slate-950 dark:to-slate-900">
                            {aiMessages.map((msg, i) => (
                                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.role === 'assistant' && (
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center mr-2 flex-shrink-0 mt-1 shadow">
                                            <FaRobot className="text-white" size={12} />
                                        </div>
                                    )}
                                    <div className={`max-w-[75%] p-3.5 rounded-2xl text-sm shadow-sm leading-relaxed ${
                                        msg.role === 'user'
                                            ? 'bg-teal-600 text-white rounded-br-none'
                                            : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 text-gray-800 dark:text-slate-100 rounded-tl-none'
                                    }`}>
                                        {msg.loading ? (
                                            <span className="flex items-center gap-1.5 text-gray-400">
                                                <FaSpinner className="animate-spin" size={12} /> Thinking...
                                            </span>
                                        ) : msg.content}
                                    </div>
                                </div>
                            ))}
                            <div ref={aiChatEndRef} />
                        </div>

                        {/* Disclaimer & Input */}
                        <div className="p-4 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 flex-shrink-0 space-y-2">
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                                <FaShieldAlt className="text-teal-600 flex-shrink-0" />
                                <span>
                                    Sukrit AI is not a therapist and can&apos;t diagnose. Conversations are not stored. Messages are sent to an external AI service with your name removed.
                                </span>
                            </div>

                            <form onSubmit={sendAiMessage} className="flex gap-3">
                                <input
                                    value={aiInput}
                                    onChange={e => setAiInput(e.target.value)}
                                    className="flex-1 border border-gray-200 dark:border-slate-700 p-3.5 rounded-xl outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm"
                                    placeholder="Share your thoughts or workload fatigue..."
                                    disabled={aiLoading}
                                />
                                <button
                                    type="submit"
                                    className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white px-6 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 shadow-lg shadow-teal-200 dark:shadow-none transition-all flex items-center gap-2"
                                    disabled={!aiInput.trim() || aiLoading}
                                >
                                    {aiLoading ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* --- TAB 2: STAFF WELLBEING TRENDS & ASSESSMENTS --- */}
                {activeTab === 'WELLBEING' && (
                    <div className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-slate-950">
                        <div className="max-w-5xl mx-auto space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                                        Staff Wellbeing &amp; Burnout Tracking
                                    </h2>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Validated clinical instruments (PHQ-9, GAD-7, WHO-5) tailored for educational staff self-reflection.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowQuiz(true)}
                                    className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-md shadow-teal-500/20 transition-all flex items-center gap-2"
                                >
                                    <span>New Screening Check-In</span>
                                </button>
                            </div>

                            {/* Support Plan & Stepped Care */}
                            <SteppedCareCard
                                user={user}
                                assessments={assessmentHistory}
                                activeReferrals={referrals}
                                onReferralCreated={() => fetchReferrals()}
                            />

                            <AssessmentTrends
                                history={assessmentHistory}
                                onTakeAssessment={() => setShowQuiz(true)}
                            />
                        </div>
                    </div>
                )}

                {/* --- TAB 3: CONSULT COUNSELOR --- */}
                {activeTab === 'COUNSELOR' && (
                    <div className="flex h-full bg-white dark:bg-slate-900 m-4 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden">
                        
                        {/* List of School Psychologists */}
                        <div className="w-64 bg-gray-50 dark:bg-slate-850 border-r border-gray-200 dark:border-slate-800 p-4 overflow-y-auto">
                            <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wider">Campus Psychologists</h3>
                            {counselors.length === 0 && <p className="text-sm text-gray-400 italic">No counseling staff found.</p>}
                            
                            {counselors.map(c => (
                                <button 
                                    key={c.id || c._id} 
                                    onClick={() => handleStartChat(c)}
                                    className={`w-full text-left p-3 rounded-xl mb-2 text-sm transition-all border ${
                                        activeSession?.counselorId === (c.id || c._id) 
                                        ? 'bg-white dark:bg-slate-800 border-teal-400 shadow-md ring-1 ring-teal-50 font-bold text-teal-700 dark:text-teal-300' 
                                        : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <FaUserMd className={activeSession?.counselorId === (c.id || c._id) ? 'text-teal-500' : 'text-gray-400'} /> 
                                        Dr. {c.name}
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Chat Area */}
                        <div className="flex-1 flex flex-col bg-white dark:bg-slate-900">
                            {activeSession ? (
                                <>
                                    <header className="p-4 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/50 flex justify-between items-center">
                                        <h3 className="font-bold text-gray-700 dark:text-gray-200 flex items-center gap-2">
                                            <FaChalkboardTeacher className="text-teal-500"/> Staff Consultation
                                        </h3>
                                        <span className="text-xs bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 px-2 py-1 rounded font-bold border border-teal-200 dark:border-teal-800">
                                            Confidential
                                        </span>
                                    </header>

                                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50 dark:bg-slate-950">
                                        {messages.map(m => {
                                            const isMine = m.senderId === user._id;
                                            return (
                                                <div key={m._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`max-w-[75%] p-3.5 rounded-2xl text-sm shadow-sm ${
                                                        isMine 
                                                        ? 'bg-teal-600 text-white rounded-br-none' 
                                                        : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200 rounded-tl-none'
                                                    }`}>
                                                        {m.content}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={chatEndRef} />
                                    </div>

                                    <form onSubmit={sendMessage} className="p-4 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 flex gap-3">
                                        <input 
                                            value={messageInput}
                                            onChange={e => setMessageInput(e.target.value)}
                                            className="flex-1 border dark:border-slate-700 p-3.5 rounded-lg outline-none focus:border-teal-500 bg-gray-50 dark:bg-slate-800 text-sm"
                                            placeholder="Type a confidential message..."
                                            disabled={isSending}
                                        />
                                        <button 
                                            className="bg-teal-600 text-white px-6 rounded-lg font-bold hover:bg-teal-700 disabled:opacity-50 shadow-md shadow-teal-100 dark:shadow-none transition-all"
                                            disabled={!messageInput.trim() || isSending}
                                        >
                                            {isSending ? <FaSpinner className="animate-spin"/> : <FaPaperPlane/>}
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center text-gray-300">
                                    <FaChalkboardTeacher size={48} className="mb-4 opacity-20"/>
                                    <p>Select a psychologist to consult regarding a student or yourself.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </ChatLayout>
        </>
    );
}