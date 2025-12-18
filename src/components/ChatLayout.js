// src/components/ChatLayout.js - COMPLETE CODE (FINAL STABLE TAILWIND COLORS & NAVIGATION)
"use client";
import { useState, useMemo } from 'react';
import { FaRobot, FaChartArea, FaUserMd, FaSignOutAlt, FaRegClock, FaUserCircle, FaEnvelopeOpenText, FaPaperPlane, FaBars, FaTimes } from 'react-icons/fa';
import ConfidentialChat from './ConfidentialChat'; 
import WellnessGraph from './WellnessGraph';

// 1. Mood Definitions (Stable Tailwind Colors)
const MOODS_DEFINITIONS = [
    { emoji: '😃', mood: 'Joy', primary: 'teal', priority: 'Normal' },
    { emoji: '😌', mood: 'Calm', primary: 'sky', priority: 'Normal' },
    { emoji: '😥', mood: 'Sad', primary: 'purple', priority: 'Critical' },
    { emoji: '😠', mood: 'Anger', primary: 'rose', priority: 'Critical' },
    { emoji: '😟', mood: 'Anxious', primary: 'blue', priority: 'Critical' },
];
const EMERGENCY_MOOD = { emoji: '🚨', mood: 'Emergency', primary: 'red', priority: 'Emergency' };

// --- The Hardcoded Map for Guaranteeing Classes ---
const COLOR_MAP = {
    // This ensures Tailwind utility classes are fully specified and work dynamically.
    teal: { pageBg: 'bg-teal-50', sidebarBg: 'bg-teal-800', navbarBg: 'bg-teal-100', primaryText: 'text-teal-600', primaryBg: 'bg-teal-600 hover:bg-teal-700', ringFocus: 'focus:ring-teal-500', chatBubble: 'bg-teal-600', lightBg: 'bg-teal-50' },
    sky: { pageBg: 'bg-sky-50', sidebarBg: 'bg-sky-800', navbarBg: 'bg-sky-100', primaryText: 'text-sky-600', primaryBg: 'bg-sky-600 hover:bg-sky-700', ringFocus: 'focus:ring-sky-500', chatBubble: 'bg-sky-600', lightBg: 'bg-sky-50' },
    purple: { pageBg: 'bg-purple-50', sidebarBg: 'bg-purple-800', navbarBg: 'bg-purple-100', primaryText: 'text-purple-600', primaryBg: 'bg-purple-600 hover:bg-purple-700', ringFocus: 'focus:ring-purple-500', chatBubble: 'bg-purple-600', lightBg: 'bg-purple-50' },
    rose: { pageBg: 'bg-rose-50', sidebarBg: 'bg-rose-800', navbarBg: 'bg-rose-100', primaryText: 'text-rose-600', primaryBg: 'bg-rose-600 hover:bg-rose-700', ringFocus: 'focus:ring-rose-500', chatBubble: 'bg-rose-600', lightBg: 'bg-rose-50' },
    blue: { pageBg: 'bg-blue-50', sidebarBg: 'bg-blue-800', navbarBg: 'bg-blue-100', primaryText: 'text-blue-600', primaryBg: 'bg-blue-600 hover:bg-blue-700', ringFocus: 'focus:ring-blue-500', chatBubble: 'bg-blue-600', lightBg: 'bg-blue-50' },
    red: { pageBg: 'bg-red-100', sidebarBg: 'bg-red-800', navbarBg: 'bg-red-200', primaryText: 'text-red-700', primaryBg: 'bg-red-700 hover:bg-red-800', ringFocus: 'focus:ring-red-600', chatBubble: 'bg-red-700', lightBg: 'bg-red-100' },
};


export default function ChatLayout({ role, user, instituteName, instituteId, children, onLogout }) {
    
    const [activeView, setActiveView] = useState('AI');
    const [currentMood, setCurrentMood] = useState(MOODS_DEFINITIONS[1]); // Default to Calm (Sky)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    const isDoctor = role === 'psychologist';
    const isTeacher = role === 'teacher';
    
    // --- Dynamic Class Lookup ---
    const currentTheme = useMemo(() => COLOR_MAP[currentMood.primary], [currentMood.primary]);

    const getPrimaryColorClass = (type) => {
        if (type === 'bg') return currentTheme.primaryBg;
        if (type === 'text') return currentTheme.primaryText;
        if (type === 'ring') return currentTheme.ringFocus;
        if (type === 'bubble') return currentTheme.chatBubble;
        if (type === 'lightBg') return currentTheme.lightBg;
        return '';
    };

    const getPriorityBadge = (priority) => {
        switch (priority) {
            case 'Emergency': return 'bg-red-600';
            case 'Critical': return 'bg-orange-500';
            case 'Normal': return 'bg-teal-500';
            default: return 'bg-gray-500';
        }
    };

    const handlePriorityChange = (mood) => {
        setCurrentMood(mood);
    };
    
    const handleReportIdentity = () => {
        if (confirm("WARNING: Reporting this session will break anonymity and reveal the user's real ID to the Institute Admin. Are you sure?")) {
            alert("User identity reported to Institute Admin for review.");
        }
    };
    
    return (
        // Page background
        <div className={`flex h-screen overflow-hidden transition-colors duration-500 ${currentTheme.pageBg}`}> 
            
            {/* --- Left Sidebar (Navigation) --- */}
            <div className={`w-64 flex flex-col transition-transform duration-300 z-30 fixed h-full md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${currentTheme.sidebarBg} text-white shadow-lg`}>
                <div className="flex items-center justify-between h-16 md:h-20 p-4 border-b border-white/20">
                    <span className="text-xl font-extrabold tracking-wider">Sukrit AI</span>
                    <button className='md:hidden' onClick={() => setIsSidebarOpen(false)}><FaTimes size={20}/></button>
                </div>
                
                {/* Main Navigation Options */}
                <div className="flex-grow p-4 space-y-2">
                    <button onClick={() => { setActiveView('AI'); setIsSidebarOpen(false); }} className={`w-full flex items-center p-3 rounded-lg text-sm font-semibold transition ${activeView === 'AI' ? 'bg-white text-gray-800' : 'hover:bg-white/10'}`}>
                        <FaRobot className="mr-3 text-lg" /> AI Support Chat
                    </button>
                    
                    {/* Public Counselor List (Student/Teacher) */}
                    {(!isDoctor) && (
                        <button onClick={() => { setActiveView('CounselorList'); setIsSidebarOpen(false); }} className={`w-full flex items-center p-3 rounded-lg text-sm font-semibold transition ${activeView === 'CounselorList' ? 'bg-white text-gray-800' : 'hover:bg-white/10'}`}>
                            <FaUserMd className="mr-3 text-lg" /> Public Counselor List
                        </button>
                    )}
                    
                    {/* Counseling Inbox (Doctor) */}
                    {isDoctor && (
                         <button onClick={() => { setActiveView('Inbox'); setIsSidebarOpen(false); }} className={`w-full flex items-center p-3 rounded-lg text-sm font-semibold transition ${activeView === 'Inbox' ? 'bg-white text-gray-800' : 'hover:bg-white/10'}`}>
                            <FaEnvelopeOpenText className="mr-3 text-lg" /> Counseling Inbox
                        </button>
                    )}
                    
                    {/* Counselor Peer Support (Doctor to Doctor) */}
                    {isDoctor && (
                        <button onClick={() => { setActiveView('CounselorList'); setIsSidebarOpen(false); }} className={`w-full flex items-center p-3 rounded-lg text-sm font-semibold transition ${activeView === 'CounselorList' ? 'bg-white text-gray-800' : 'hover:bg-white/10'}`}>
                            <FaUserCircle className="mr-3 text-lg" /> Counselor Peer Support
                        </button>
                    )}

                    {(isTeacher || isDoctor) && (
                         <button onClick={() => { setActiveView('Graph'); setIsSidebarOpen(false); }} className={`w-full flex items-center p-3 rounded-lg text-sm font-semibold transition ${activeView === 'Graph' ? 'bg-white text-gray-800' : 'hover:bg-white/10'}`}>
                            <FaChartArea className="mr-3 text-lg" /> View Wellness Graph
                        </button>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-white/20">
                    <button onClick={onLogout} className="w-full flex items-center p-3 rounded-lg text-sm font-semibold transition hover:bg-red-500">
                        <FaSignOutAlt className="mr-3 text-lg" /> Logout
                    </button>
                </div>
            </div>
            
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && <div className="fixed inset-0 bg-black opacity-50 z-20 md:hidden" onClick={() => setIsSidebarOpen(false)}></div>}

            {/* --- Main Content Area --- */}
            <div className="flex-grow flex flex-col">
                {/* Header/Navbar */}
                <header className={`h-16 flex items-center justify-between px-4 sm:px-6 shadow-md border-b border-gray-100 ${currentTheme.navbarBg}`}>
                    <div className='flex items-center space-x-3'>
                        <button className='md:hidden' onClick={() => setIsSidebarOpen(true)}><FaBars size={20} className='text-gray-600'/></button>
                        <div className="text-gray-600 text-sm hidden sm:block">
                            Logged in as: <span className="font-bold">{role.toUpperCase()}</span> | {instituteName}
                        </div>
                    </div>
                    
                    {/* Mood Emojis (Color Changer) in Navbar */}
                    <div className="flex items-center space-x-2">
                        {[...MOODS_DEFINITIONS, EMERGENCY_MOOD].map((m) => (
                            <button
                                key={m.mood}
                                onClick={() => handlePriorityChange(m)}
                                className={`p-1 rounded-full transition-all font-sans text-xl focus:outline-none border-2 border-transparent ${currentMood.mood === m.mood ? `${currentTheme.primaryText} border-${currentTheme.primaryText.split('-')[1]}-200` : 'text-gray-400 hover:text-gray-600'}`}
                                title={`Set Mood to ${m.mood} (Priority: ${m.priority})`}
                            >
                                {m.emoji}
                            </button>
                        ))}
                    </div>

                    {/* Priority Indicator */}
                    <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full text-white ${getPriorityBadge(currentMood.priority)} hidden sm:block`}>
                            {currentMood.mood}
                        </span>
                        <FaRegClock className='text-gray-500'/>
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="flex-grow p-4 overflow-hidden">
                    
                    {/* AI Chat Mode */}
                    {activeView === 'AI' && (
                        <div className="h-full rounded-xl shadow-lg p-6 flex flex-col bg-white">
                            <h3 className="text-xl font-bold text-gray-800 mb-4">AI Chat Mode</h3>
                            {children}
                        </div>
                    )}
                    
                    {/* Counselor List/Chat View (Student/Teacher/Counselor Peer Support) */}
                    {(activeView === 'CounselorList' || activeView === 'Inbox') && (
                        <ConfidentialChat
                            user={user}
                            instituteId={instituteId}
                            isDoctor={isDoctor}
                            activeView={activeView}
                            currentMood={currentMood}
                            getPrimaryColorClass={getPrimaryColorClass}
                            onReportIdentity={handleReportIdentity}
                        />
                    )}

                    {/* Teacher/Psychologist Wellness Graph View */}
                    {activeView === 'Graph' && (
                        <WellnessGraph 
                            instituteId={instituteId} 
                            role={role} 
                        />
                    )}
                </main>
            </div>
        </div>
    );
}