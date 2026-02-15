
import React, { useState, useEffect, useCallback } from 'react';
import { CameraScanner } from './components/CameraScanner';
import { AnalysisResult } from './components/AnalysisResult';
import { FoodAnalysis, ScanResult, ChatMessage, User } from './types';
import { analyzeFoodImage, chatWithAI } from './services/geminiService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [view, setView] = useState<'home' | 'scanner' | 'result' | 'history' | 'profile' | 'login'>('home');
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('theme') !== 'light');
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [language, setLanguage] = useState<'en' | 'hi'>(() => (localStorage.getItem('lang') as any) || 'en');
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('lang', language);
  }, [language]);

  const handleGoogleSignIn = () => {
    setShowLoginModal(true);
  };

  const completeLogin = (email: string, name: string) => {
    const newUser: User = { 
      name, 
      email, 
      language,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}&backgroundColor=b6e3f4`
    };
    setUser(newUser);
    localStorage.setItem('user', JSON.stringify(newUser));
    setShowLoginModal(false);
    setView('home');
  };

  const handleCapture = useCallback(async (image: string) => {
    setCurrentImage(image);
    setIsProcessing(true);
    setAnalysis(null);
    setView('result');

    try {
      const result = await analyzeFoodImage(image);
      setAnalysis(result);
      const newScan: ScanResult = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        image,
        analysis: result
      };
      setHistory(prev => [newScan, ...prev]);
    } catch (err) {
      console.error(err);
      alert("Scan Failure: Deep analysis failed. Please retry with better lighting.");
      setView('home');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg: ChatMessage = { role: 'user', text: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    try {
      const aiResponse = await chatWithAI(chatMessages, chatInput);
      setChatMessages(prev => [...prev, { role: 'model', text: aiResponse }]);
    } catch (e) {
      setChatMessages(prev => [...prev, { role: 'model', text: "Signal degradation. Re-analyzing..." }]);
    }
  };

  if (!user) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-8 ${isDarkMode ? 'bg-[#0a0a0c] text-white' : 'bg-[#f4f7f6] text-slate-900'}`}>
        <div className="text-center space-y-10 animate-in fade-in zoom-in duration-1000 max-w-sm w-full">
          <div className="relative inline-block group">
             <div className="w-40 h-40 bg-gradient-to-tr from-emerald-600 to-indigo-500 rounded-[3rem] mx-auto flex items-center justify-center shadow-[0_30px_60px_rgba(16,185,129,0.3)] group-hover:rotate-6 transition-transform">
                <svg className="w-20 h-20 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             </div>
             <div className="absolute -bottom-4 -right-4 bg-emerald-500 text-white text-[10px] font-black px-5 py-2 rounded-2xl shadow-2xl tracking-[0.2em] uppercase">SafeBite v3</div>
          </div>
          
          <div className="space-y-4">
            <h1 className="text-6xl font-black tracking-tighter italic uppercase leading-none">SafeBite</h1>
            <p className="text-sm opacity-40 font-bold uppercase tracking-[0.4em]">Forensic Bio-Scanner</p>
          </div>

          <div className="space-y-4">
            <button 
              onClick={handleGoogleSignIn}
              className="w-full flex items-center justify-center gap-4 bg-white text-slate-700 border border-slate-200 px-8 py-6 rounded-[2.5rem] font-black text-sm uppercase tracking-widest shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-95 transition-all"
            >
              <img src="https://www.gstatic.com/images/branding/product/1x/googleg_48dp.png" alt="Google" className="w-6 h-6" />
              <span>Login with Gmail</span>
            </button>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-30 italic">Secure Laboratory Authentication</p>
          </div>
        </div>

        {showLoginModal && (
          <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-[#121214] w-full max-w-sm rounded-[4rem] p-12 shadow-[0_60px_150px_rgba(0,0,0,0.5)] text-center space-y-10 border dark:border-white/5">
              <div className="space-y-2">
                <img src="https://www.gstatic.com/images/branding/product/1x/googleg_48dp.png" alt="Google" className="w-14 h-14 mx-auto" />
                <h3 className="text-3xl font-black italic uppercase tracking-tighter">Choose Account</h3>
                <p className="text-xs opacity-40 font-bold uppercase tracking-[0.2em]">Safety Protocol Initiation</p>
              </div>
              <div className="space-y-4">
                {[
                  { email: 'alex.bio@gmail.com', name: 'Alex Forensic' },
                  { email: 'guest.scanner@gmail.com', name: 'SafeBite Guest' }
                ].map((acc) => (
                  <button 
                    key={acc.email}
                    onClick={() => completeLogin(acc.email, acc.name)}
                    className="w-full flex items-center gap-5 p-6 rounded-[2rem] hover:bg-slate-50 dark:hover:bg-white/5 transition-all text-left border dark:border-white/5 group"
                  >
                    <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white font-black text-xl group-hover:scale-110 transition-transform shadow-lg">{acc.name[0]}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-sm uppercase tracking-tighter">{acc.name}</p>
                      <p className="text-xs opacity-40 truncate">{acc.email}</p>
                    </div>
                  </button>
                ))}
              </div>
              <button onClick={() => setShowLoginModal(false)} className="text-[10px] font-black uppercase tracking-[0.5em] opacity-30 hover:opacity-100 transition-opacity">Abort Access</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-all duration-500 font-sans ${isDarkMode ? 'bg-[#0a0a0c] text-white' : 'bg-[#f4f7f6] text-slate-900'}`}>
      
      <header className="fixed top-0 left-0 right-0 z-[100] px-8 py-6 flex justify-between items-center backdrop-blur-3xl border-b dark:border-white/5 border-black/5 bg-white/70 dark:bg-black/70">
        <div className="flex items-center gap-4 group cursor-pointer" onClick={() => setView('home')}>
          <div className="w-12 h-12 bg-gradient-to-tr from-emerald-600 to-indigo-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-emerald-500/20 group-hover:scale-110 transition-all">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <span className="text-2xl font-black tracking-tighter italic uppercase hidden xs:block">SafeBite</span>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex bg-black/10 dark:bg-white/5 rounded-2xl p-1 border border-white/5 shadow-inner">
            <button 
              onClick={() => setLanguage('en')}
              className={`px-4 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all ${language === 'en' ? 'bg-white dark:bg-white/10 shadow-lg text-emerald-500' : 'opacity-40'}`}
            >
              EN
            </button>
            <button 
              onClick={() => setLanguage('hi')}
              className={`px-4 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all ${language === 'hi' ? 'bg-white dark:bg-white/10 shadow-lg text-emerald-500' : 'opacity-40'}`}
            >
              HI
            </button>
          </div>

          <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-3 bg-black/5 dark:bg-white/5 rounded-2xl transition-all active:scale-90 border border-white/5 shadow-inner text-xl">
            {isDarkMode ? '🔆' : '🌙'}
          </button>
          
          <button onClick={() => setView('profile')} className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-emerald-500/20 shadow-inner hover:border-emerald-500 transition-colors">
            <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
          </button>
        </div>
      </header>

      <main className="pt-28 pb-44 px-6 max-w-xl mx-auto">
        {view === 'home' && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className={`p-10 rounded-[4rem] ${isDarkMode ? 'bg-[#0f0f12] border border-white/5 shadow-3xl' : 'bg-white shadow-2xl shadow-slate-200'} relative overflow-hidden`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl -mr-16 -mt-16" />
              <div className="flex justify-between items-start mb-12">
                <div className="space-y-2">
                  <h2 className="text-4xl font-black tracking-tight italic uppercase leading-none">{language === 'hi' ? 'स्कैनर' : 'Scanner'}</h2>
                  <p className="text-[10px] font-black uppercase tracking-[0.5em] text-emerald-500">System Ready</p>
                </div>
                <div className="text-6xl drop-shadow-2xl">🧬</div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="p-8 rounded-[2.5rem] bg-emerald-500/5 border border-emerald-500/10 flex flex-col justify-between h-40">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30">Scan Success</span>
                  <span className="text-4xl font-black tracking-tighter font-mono italic">100%</span>
                </div>
                <div className="p-8 rounded-[2.5rem] bg-indigo-500/5 border border-indigo-500/10 flex flex-col justify-between h-40">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30">Total Audit</span>
                  <span className="text-4xl font-black tracking-tighter font-mono italic">{history.length}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center py-12 relative">
              <div className="absolute inset-0 bg-emerald-500/10 blur-[150px] rounded-full pointer-events-none" />
              <button 
                onClick={() => setView('scanner')}
                className="group relative w-80 h-80 rounded-[7rem] bg-slate-900 dark:bg-white text-white dark:text-black flex flex-col items-center justify-center shadow-3xl hover:scale-[1.05] active:scale-95 transition-all duration-700 overflow-hidden"
              >
                <div className="absolute inset-4 border-2 border-emerald-500/30 rounded-[6rem] group-hover:scale-110 transition-transform duration-1000" />
                <div className="w-28 h-28 mb-8 bg-emerald-500 rounded-[3rem] flex items-center justify-center shadow-2xl group-hover:rotate-180 transition-transform duration-1000">
                   <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                <span className="text-3xl font-black uppercase tracking-[0.3em] italic">{language === 'hi' ? 'स्कैन करें' : 'Scan Now'}</span>
                <span className="text-[11px] font-bold opacity-30 uppercase tracking-[0.6em] mt-3">Vision Engine 4.0</span>
              </button>
            </div>
          </div>
        )}

        {view === 'scanner' && (
          <div className="w-full animate-in slide-in-from-right-12 duration-500">
            <div className="mb-14 flex items-center justify-between">
              <button onClick={() => setView('home')} className="w-16 h-16 bg-white/10 dark:bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center text-3xl hover:bg-emerald-500/20 transition-all">←</button>
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-black tracking-[0.6em] text-emerald-500 uppercase mb-2">Diagnostic Mode</span>
                <span className="text-3xl font-black uppercase tracking-tighter italic">{language === 'hi' ? 'विजन फीड' : 'Vision Feed'}</span>
              </div>
              <div className="w-16" />
            </div>
            <CameraScanner onCapture={handleCapture} isProcessing={isProcessing} />
          </div>
        )}

        {view === 'result' && (
          <div className="animate-in fade-in slide-in-from-bottom-12 duration-500">
            {isProcessing ? (
              <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-12">
                 <div className="relative">
                    <div className="w-48 h-48 border-[10px] border-emerald-500/10 rounded-full" />
                    <div className="absolute inset-0 border-[10px] border-emerald-500 border-t-transparent rounded-full animate-spin" />
                    <div className="absolute inset-12 bg-emerald-500/20 rounded-full animate-pulse flex items-center justify-center text-emerald-500 font-black italic uppercase tracking-tighter text-sm">Analyzing</div>
                 </div>
                 <div className="text-center space-y-4">
                   <p className="font-black uppercase text-4xl tracking-tighter text-emerald-500 italic">Detecting Toxins</p>
                   <p className="text-xs opacity-30 font-bold uppercase tracking-[0.6em]">Scanning Cellular Integrity...</p>
                 </div>
              </div>
            ) : analysis && (
              <AnalysisResult 
                analysis={analysis} 
                imageUrl={currentImage!} 
                onReset={() => setView('home')} 
                isDarkMode={isDarkMode}
                globalLanguage={language}
              />
            )}
          </div>
        )}

        {view === 'history' && (
           <div className="space-y-10 animate-in slide-in-from-bottom-12">
              <div className="flex justify-between items-center bg-white/5 p-10 rounded-[3.5rem] border border-white/5">
                <h2 className="text-4xl font-black italic uppercase tracking-tighter">Diagnostic Logs</h2>
                <button onClick={() => setView('home')} className="bg-emerald-500 text-white px-10 py-4 rounded-3xl text-[10px] font-black uppercase tracking-widest shadow-2xl active:scale-95 transition-all">Back</button>
              </div>
              <div className="space-y-6">
                {history.length === 0 ? (
                  <div className="p-20 text-center opacity-20 font-black uppercase tracking-[0.5em] italic">No Logs Found</div>
                ) : history.map((item) => (
                  <div key={item.id} className="bg-white/5 p-8 rounded-[3rem] border border-white/10 flex gap-8 items-center group hover:border-emerald-500 transition-all cursor-pointer shadow-xl" onClick={() => {setAnalysis(item.analysis); setCurrentImage(item.image); setView('result');}}>
                    <img src={item.image} className="w-28 h-28 rounded-[2rem] object-cover grayscale group-hover:grayscale-0 transition-all duration-700 shadow-2xl" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-black truncate text-2xl tracking-tighter uppercase italic">{item.analysis.name}</h3>
                      <p className="text-[10px] font-bold opacity-30 uppercase tracking-[0.3em] mt-1">{new Date(item.timestamp).toLocaleDateString()}</p>
                      <div className="mt-5 flex items-center gap-5">
                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${item.analysis.isHealthy ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                          {item.analysis.isHealthy ? 'Safe' : 'Risk'}
                        </span>
                        <span className="text-lg font-black text-emerald-500 font-mono italic">{item.analysis.safetyScore}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
           </div>
        )}

        {view === 'profile' && user && (
          <div className="bg-white/5 rounded-[4rem] p-16 border border-white/10 text-center space-y-12 animate-in zoom-in-95 shadow-[0_60px_150px_rgba(0,0,0,0.5)]">
             <div className="relative inline-block group">
               <img src={user.avatar} className="w-40 h-40 rounded-full mx-auto border-[10px] border-[#0a0a0c] shadow-3xl ring-8 ring-emerald-500/10 group-hover:scale-105 transition-transform" alt="Avatar" />
               <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl">Verified Agent</div>
             </div>
             <div>
                <h2 className="text-4xl font-black italic uppercase tracking-tighter">{user.name}</h2>
                <p className="text-sm opacity-40 font-bold uppercase tracking-[0.3em] mt-2">{user.email}</p>
             </div>
             <div className="grid grid-cols-2 gap-6">
               <div className="bg-white/5 p-8 rounded-[3rem] border border-white/5">
                 <div className="text-3xl font-black text-emerald-400 tracking-tighter uppercase">{language}</div>
                 <div className="text-[10px] font-bold uppercase opacity-30 tracking-widest mt-2">Preferred Lang</div>
               </div>
               <div className="bg-white/5 p-8 rounded-[3rem] border border-white/5">
                 <div className="text-3xl font-black text-emerald-400 tracking-tighter">{history.length}</div>
                 <div className="text-[10px] font-bold uppercase opacity-30 tracking-widest mt-2">Bio-Analyses</div>
               </div>
             </div>
             <div className="space-y-5 pt-6">
               <button onClick={() => { setUser(null); localStorage.removeItem('user'); setView('login'); }} className="w-full py-8 border-2 border-red-500/20 text-red-500 rounded-[3rem] font-black text-sm uppercase tracking-[0.5em] hover:bg-red-500/5 transition-all">Terminate Session</button>
               <button onClick={() => setView('home')} className="w-full py-8 bg-slate-900 dark:bg-white text-white dark:text-black rounded-[3rem] font-black text-sm uppercase tracking-[0.5em] active:scale-95 transition-all">Return to Lab</button>
             </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-12 left-10 right-10 z-[100]">
        <div className="max-w-md mx-auto bg-black/95 backdrop-blur-3xl rounded-[4rem] border border-white/10 p-5 shadow-[0_50px_150px_rgba(0,0,0,1)] flex justify-between items-center">
          {[
            { id: 'home', icon: '🏠', label: 'Hub' },
            { id: 'history', icon: '📊', label: 'Logs' },
            { id: 'scanner', icon: '📸', label: 'Scan', special: true },
            { id: 'profile', icon: '🤖', label: 'Lab AI' },
          ].map((item, idx) => (
            <button 
              key={idx} 
              onClick={() => {
                if(item.id === 'profile') setIsChatOpen(true);
                else setView(item.id as any);
              }}
              className={`relative flex flex-col items-center justify-center transition-all ${item.special ? 'w-24 h-24 bg-emerald-500 rounded-full -mt-20 border-[10px] border-[#0a0a0c] shadow-3xl active:scale-90' : 'w-20 h-20'}`}
            >
              <span className={`text-3xl ${view === item.id && !item.special ? 'scale-125 text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'text-white/30'}`}>{item.icon}</span>
              {!item.special && <span className={`text-[9px] font-black uppercase tracking-[0.4em] mt-2.5 ${view === item.id ? 'text-emerald-500' : 'text-white/20'}`}>{item.label}</span>}
            </button>
          ))}
        </div>
      </nav>

      {isChatOpen && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-8 animate-in fade-in duration-500">
          <div className="w-full max-w-lg bg-white dark:bg-[#0f0f12] h-[85vh] rounded-[5rem] flex flex-col shadow-3xl overflow-hidden border dark:border-white/10">
             <div className="p-12 bg-gradient-to-r from-emerald-600 to-indigo-700 text-white flex justify-between items-center">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-white/20 rounded-[2.5rem] flex items-center justify-center text-5xl shadow-inner animate-pulse">🤖</div>
                  <div>
                    <span className="font-black text-3xl block leading-none tracking-tighter uppercase italic">Lab Concierge</span>
                    <span className="text-[10px] font-bold opacity-60 tracking-[0.5em] uppercase mt-3">Active Bio-Stream</span>
                  </div>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="w-16 h-16 bg-black/20 hover:bg-black/40 rounded-[2rem] text-4xl transition-all">×</button>
             </div>
             <div className="flex-1 p-12 overflow-y-auto space-y-10">
                <div className="bg-slate-100 dark:bg-white/5 p-8 rounded-[3.5rem] rounded-tl-none text-lg font-medium leading-relaxed italic border border-current/5 shadow-inner">
                   {language === 'hi' ? 'प्रोटोकॉल ७ सक्रिय। मैं आपके आहार सुरक्षा प्रश्नों का उत्तर देने के लिए तैयार हूँ।' : 'Protocol 7 fully active. I am ready to assist with your dietary safety queries and substance analysis.'}
                </div>
                {chatMessages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-6 duration-500`}>
                    <div className={`p-8 rounded-[3.5rem] text-base font-bold leading-relaxed max-w-[90%] shadow-2xl ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-100 dark:bg-white/5 rounded-tl-none border border-current/5'}`}>
                      {m.text}
                    </div>
                  </div>
                ))}
             </div>
             <div className="p-12 border-t dark:border-white/5 flex gap-6 bg-slate-50 dark:bg-black/40 backdrop-blur-3xl">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendChatMessage()}
                  placeholder={language === 'hi' ? 'सुरक्षा प्रश्न पूछें...' : 'Query bio-markers...'}
                  className="flex-1 bg-white dark:bg-black/50 border-2 border-black/5 dark:border-white/10 rounded-[2.5rem] px-10 py-8 text-base outline-none focus:ring-8 focus:ring-emerald-500/10 shadow-inner"
                />
                <button onClick={sendChatMessage} className="bg-emerald-500 text-white w-24 h-24 rounded-[2.5rem] flex items-center justify-center shadow-3xl hover:bg-emerald-600 hover:scale-110 active:scale-90 transition-all">
                   <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                </button>
             </div>
          </div>
        </div>
      )}

      <style>{`
        ::-webkit-scrollbar { width: 0px; }
        .shadow-3xl { box-shadow: 0 40px 80px -20px rgba(0, 0, 0, 0.4); }
        @media (max-width: 400px) { .xs\\:hidden { display: none; } }
      `}</style>
    </div>
  );
};

export default App;
