'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import ChatLayout from '@/components/ChatLayout';
import StudentProfileTab from '@/components/StudentProfileTab';
import RiskQuestionnaire from '@/components/RiskQuestionnaire';
import EmergencyModal from '@/components/EmergencyModal';
import ConsentModal from '@/components/ConsentModal';
import SettingsModal from '@/components/SettingsModal';
import { FaPaperPlane, FaUserMd, FaSpinner, FaCircle, FaRobot, FaShieldAlt } from 'react-icons/fa';

export default function StudentChatPage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [instituteName, setInstituteName] = useState('Loading...');
    const [activeTab, setActiveTab] = useState('AI');

    const [counselors, setCounselors] = useState([]);
    const [activeSession, setActiveSession] = useState(null);
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [showQuiz, setShowQuiz] = useState(false);
    const [showEmergencyModal, setShowEmergencyModal] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    // AI Chat state
    const [aiMessages, setAiMessages] = useState([
        { role: 'assistant', content: "Hi there! I'm Sukrit, your AI wellness companion. How are you feeling today? 😊" }
    ]);
    const [aiInput, setAiInput] = useState('');

    const chatEndRef = useRef(null);

    // 1. Auth & Load Data via HTTP-only Cookie /api/auth/me
    useEffect(() => {
        async function checkAuth() {
            try {
                const res = await fetch('/api/auth/me');
                if (!res.ok) {
                    localStorage.removeItem('studentUser');
                    router.push('/student/login');
                    return;
                }
                const data = await res.json();
                const u = data.user;
                if (!u || u.role !== 'student') {
                    router.push('/student/login');
                    return;
                }

                setUser(u);
                setInstituteName(u.instituteName || 'Campus Portal');

                // Fetch Counselors for this institute
                fetch('/api/institute/counselors')
                    .then(r => r.json())
                    .then(d => {
                        setCounselors(d.counselors || []);
                    })
                    .catch(err => console.error('Counselor load error:', err));

                // Check assessment history — if none yet, prompt initial check-in
                fetch('/api/assessment/history')
                    .then(r => r.json())
                    .then(d => {
                        if (!d.history || d.history.length === 0) {
                            setShowQuiz(true);
                        }
                    })
                    .catch(() => {});
            } catch (err) {
                console.error('Auth check failed:', err);
                router.push('/student/login');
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

    // 3. Polling for chat messages
    useEffect(() => {
        if (!activeSession) return;
        fetchMessages(activeSession._id);
        const interval = setInterval(() => fetchMessages(activeSession._id), 3000);
        return () => clearInterval(interval);
    }, [activeSession, fetchMessages]);

    // 4. Scroll
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, aiMessages, activeTab]);

    // 5. Start Chat with Counselor
    const handleStartChat = async (targetCounselor) => {
        const targetId = targetCounselor.id || targetCounselor._id;

        if (!targetId) {
            alert('Error: Counselor identifier missing.');
            return;
        }

        try {
            const res = await fetch('/api/chat/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    counselorId: targetId 
                }),
            });

            const data = await res.json();
            
            if (res.ok) {
                setActiveSession(data.session);
                fetchMessages(data.session._id);
            } else {
                alert('Chat Failed: ' + (data.message || 'Server Error'));
            }
        } catch (err) { 
            console.error('Start chat error', err); 
        }
    };

    // 6. Send Message to Counselor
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
        } catch (err) { 
            console.error(err); 
        } finally { 
            setIsSending(false); 
        }
    };

    // 7. Send AI Message with Deterministic Crisis Intercept Handling
    const sendAiMessage = async (e) => {
        e.preventDefault();
        if (!aiInput.trim() || isSending) return;

        const userMessage = { role: 'user', content: aiInput };
        const updatedMessages = [...aiMessages, userMessage];
        setAiMessages(updatedMessages);
        setAiInput('');
        setIsSending(true);

        // Add a loading placeholder
        setAiMessages(prev => [...prev, { role: 'assistant', content: null, loading: true }]);

        try {
            const res = await fetch('/api/ai-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: updatedMessages.filter(m => !m.loading),
                }),
            });
            const data = await res.json();

            // If crisis detected server-side: activate calm emergency support modal
            if (data.crisis) {
                setShowEmergencyModal(true);
            }

            const reply = data.message || 'I am here with you. How can I best support you today?';
            setAiMessages(prev => [
                ...prev.filter(m => !m.loading),
                { role: 'assistant', content: reply }
            ]);
        } catch (err) {
            console.error('AI Chat Error:', err);
            setAiMessages(prev => [
                ...prev.filter(m => !m.loading),
                { role: 'assistant', content: 'Connection issue. Please reach out to your counselor or try again in a moment.' }
            ]);
        } finally {
            setIsSending(false);
        }
    };

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
        } catch (err) {
            console.error('Logout error:', err);
        }
        localStorage.removeItem('studentUser');
        router.push('/student/login');
    };

    if (!user) return <div className="p-10 text-center text-blue-600 font-bold animate-pulse">Loading Sukrit Portal...</div>;

    return (
        <>
            {showQuiz && (
                <RiskQuestionnaire
                    user={user}
                    onComplete={(assessment) => {
                        setShowQuiz(false);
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
                role="student"
                user={user}
                instituteId={user.instituteId}
                instituteName={instituteName}
                onLogout={handleLogout}
                onOpenSettings={() => setIsSettingsOpen(true)}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
            >
                {activeTab === 'AI' && (
                    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
                        {/* Chat Header */}
                        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex-shrink-0">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow">
                                <FaRobot className="text-white" size={18} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 dark:text-gray-100">Sukrit AI Companion</h3>
                                <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                                    <FaCircle size={6} /> Online &bull; Active Safety Intercept
                                </span>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-blue-50/20 to-purple-50/20 dark:from-slate-950 dark:to-slate-900">
                            {aiMessages.map((msg, i) => (
                                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.role === 'assistant' && (
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mr-2 flex-shrink-0 mt-1 shadow">
                                            <FaRobot className="text-white" size={12} />
                                        </div>
                                    )}
                                    <div className={`max-w-[75%] p-3.5 rounded-2xl text-sm shadow-sm leading-relaxed ${
                                        msg.role === 'user'
                                            ? 'bg-indigo-600 text-white rounded-br-none'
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
                            <div ref={chatEndRef} />
                        </div>

                        {/* Always-Visible Disclaimer & Input Form */}
                        <div className="p-4 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 flex-shrink-0 space-y-2">
                            {/* Required Disclaimer */}
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                                <FaShieldAlt className="text-indigo-500 flex-shrink-0" />
                                <span>
                                    Sukrit AI is not a therapist and can&apos;t diagnose. Conversations are not stored. Messages are sent to an external AI service with your name removed.
                                </span>
                            </div>

                            <form onSubmit={sendAiMessage} className="flex gap-3">
                                <input
                                    value={aiInput}
                                    onChange={e => setAiInput(e.target.value)}
                                    className="flex-1 border border-gray-200 dark:border-slate-700 p-3.5 rounded-xl outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm"
                                    placeholder="Share what is on your mind..."
                                    disabled={isSending}
                                />
                                <button
                                    type="submit"
                                    className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 shadow-lg shadow-indigo-200 dark:shadow-none transition-all flex items-center gap-2"
                                    disabled={!aiInput.trim() || isSending}
                                >
                                    {isSending ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {activeTab === 'COUNSELOR' && (
                    <div className="flex h-full bg-white dark:bg-slate-900 m-4 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden">
                        <div className="w-72 bg-gray-50 dark:bg-slate-850 border-r border-gray-200 dark:border-slate-800 p-4 overflow-y-auto">
                            <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wider">Campus Counselors</h3>
                            
                            {counselors.length === 0 && <p className="text-gray-400 text-sm">No counselors found for this institute.</p>}

                            {counselors.map(c => (
                                <button 
                                    key={c.id || c._id} 
                                    onClick={() => handleStartChat(c)}
                                    className={`w-full text-left p-3 rounded-xl mb-2 text-sm transition-all border ${activeSession?.counselorId === (c.id || c._id) ? 'bg-white dark:bg-slate-800 border-indigo-400 shadow-md ring-1 ring-indigo-50 font-bold text-indigo-700 dark:text-indigo-300' : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100'}`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400"><FaUserMd /></div>
                                        <div><div className="font-bold">{c.name || 'Campus Counselor'}</div><div className="text-[10px] text-emerald-500 flex items-center gap-1"><FaCircle size={6}/> Available</div></div>
                                    </div>
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 flex flex-col bg-white dark:bg-slate-900">
                            {activeSession ? (
                                <>
                                    <header className="p-4 border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50 flex justify-between items-center">
                                        <h3 className="font-bold text-gray-700 dark:text-gray-200 flex items-center gap-2"><FaUserMd className="text-indigo-500"/> Confidential Counselor Session</h3>
                                        <span className="text-xs bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-2 py-1 rounded font-bold">Encrypted</span>
                                    </header>
                                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50 dark:bg-slate-950">
                                        {messages.map(m => {
                                            const isMine = m.senderId === user._id || m.senderId === user.usn;
                                            return (
                                                <div key={m._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`max-w-[75%] p-3.5 rounded-2xl text-sm shadow-sm ${isMine ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200 rounded-tl-none'}`}>{m.content}</div>
                                                </div>
                                            );
                                        })}
                                        <div ref={chatEndRef} />
                                    </div>
                                    <form onSubmit={sendMessage} className="p-4 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 flex gap-3">
                                        <input value={messageInput} onChange={e => setMessageInput(e.target.value)} className="flex-1 border dark:border-slate-700 p-3.5 rounded-xl outline-none focus:border-indigo-500 bg-gray-50 dark:bg-slate-800 text-sm" placeholder="Type message..." disabled={isSending}/>
                                        <button className="bg-indigo-600 text-white px-6 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50" disabled={!messageInput.trim() || isSending}><FaPaperPlane/></button>
                                    </form>
                                </>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center text-gray-300">
                                    <FaUserMd size={48} className="mb-4 opacity-20"/>
                                    <p>Select a campus counselor to start a confidential dialogue.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'PROFILE' && (
                    <StudentProfileTab user={user} onRetakeQuiz={() => setShowQuiz(true)} />
                )}
            </ChatLayout>
        </>
    );
}