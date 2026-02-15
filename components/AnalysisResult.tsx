
import React, { useState, useEffect } from 'react';
import { FoodAnalysis } from '../types';
import { translateToHindi, getSaferAlternatives } from '../services/geminiService';

interface AnalysisResultProps {
  analysis: FoodAnalysis;
  imageUrl: string;
  onReset: () => void;
  isDarkMode: boolean;
  globalLanguage: 'en' | 'hi';
}

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ analysis, imageUrl, onReset, isDarkMode, globalLanguage }) => {
  const [translated, setTranslated] = useState<string | null>(null);
  const [alternatives, setAlternatives] = useState<any>(null);
  const [loadingAlt, setLoadingAlt] = useState(false);

  useEffect(() => {
    if (globalLanguage === 'hi' && !translated && analysis) {
      const textToTranslate = `${analysis.summary ?? 'Scanning.'}. Safety Assessment: ${analysis.healthReason ?? 'Unknown'}. Expiry Forecast: ${analysis.expiryPrediction ?? 'N/A'}`;
      translateToHindi(textToTranslate).then(setTranslated).catch(() => setTranslated("अनुवाद विफल."));
    }
  }, [globalLanguage, analysis, translated]);

  const nutInfo = analysis?.nutritionalInfo ?? { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  const additives = analysis?.harmfulAdditives ?? [];
  const name = analysis?.name ?? "Unknown Substance";
  const safetyScore = analysis?.safetyScore ?? 50;
  const isHealthy = !!analysis?.isHealthy;
  const healthReason = analysis?.healthReason ?? "Insufficient data for health claim.";
  const expiry = analysis?.expiryPrediction ?? "Indeterminate";

  const handleAlternatives = async () => {
    setLoadingAlt(true);
    try {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const res = await getSaferAlternatives(name, pos.coords.latitude, pos.coords.longitude);
        setAlternatives(res);
        setLoadingAlt(false);
      }, async () => {
        const res = await getSaferAlternatives(name);
        setAlternatives(res);
        setLoadingAlt(false);
      });
    } catch (e) {
      setLoadingAlt(false);
    }
  };

  const statusColors: Record<string, string> = {
    'fresh': 'bg-emerald-500 text-white',
    'consume-soon': 'bg-amber-500 text-white animate-pulse',
    'unsafe': 'bg-red-600 text-white'
  };

  const macroColors: Record<string, string> = {
    calories: 'from-orange-500 to-rose-600',
    protein: 'from-blue-500 to-indigo-700',
    carbs: 'from-amber-400 to-orange-600',
    fat: 'from-emerald-500 to-teal-700',
    fiber: 'from-lime-500 to-emerald-600'
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-12 duration-700 pb-32">
      
      {/* Visual Diagnosis */}
      <div className={`relative rounded-[4rem] overflow-hidden ${isDarkMode ? 'bg-[#0f0f12] border border-white/5 shadow-3xl' : 'bg-white shadow-2xl shadow-slate-200'}`}>
        <div className="relative h-[450px]">
          <img src={imageUrl} alt="Substance" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          
          <button 
            onClick={onReset}
            className="absolute top-10 right-10 w-16 h-16 bg-black/40 backdrop-blur-3xl border border-white/20 rounded-[2rem] flex items-center justify-center text-white text-4xl active:scale-90 z-10"
          >
            ×
          </button>

          <div className="absolute bottom-12 left-12 right-12">
            <div className="flex flex-wrap gap-4 mb-6">
              <span className={`px-6 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl ${statusColors[analysis?.status ?? 'fresh']}`}>
                {analysis?.status?.replace('-', ' ') ?? 'Analyzing'}
              </span>
              <span className={`px-6 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] border backdrop-blur-3xl ${isHealthy ? 'border-emerald-500/50 text-emerald-400' : 'border-red-500/50 text-red-400'}`}>
                {isHealthy ? (globalLanguage === 'hi' ? 'सुरक्षित' : 'Bio-Safe') : (globalLanguage === 'hi' ? 'असुरक्षित' : 'Bio-Risk')}
              </span>
            </div>
            
            <h2 className="text-6xl font-black text-white leading-none mb-4 tracking-tighter italic uppercase drop-shadow-2xl truncate">
              {name}
            </h2>

            <div className="flex gap-12 mt-10">
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase text-white/40 tracking-[0.4em] mb-2">{globalLanguage === 'hi' ? 'सुरक्षा सूचकांक' : 'Safety Index'}</span>
                <span className="text-5xl font-black text-emerald-400 font-mono tracking-tighter">{safetyScore}%</span>
              </div>
              <div className="w-[1px] h-16 bg-white/20 self-center" />
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase text-white/40 tracking-[0.4em] mb-2">{globalLanguage === 'hi' ? 'स्थायित्व अवधि' : 'Expiry Forecast'}</span>
                <span className="text-4xl font-black text-cyan-400 font-mono tracking-tighter truncate max-w-[150px]">{expiry}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-12 space-y-12">
          
          {/* Stability Forecast Section */}
          <section className="space-y-6">
             <h3 className="text-[10px] font-black uppercase tracking-[0.6em] opacity-30 flex items-center gap-5">
              <span className="w-12 h-[1px] bg-current" /> {globalLanguage === 'hi' ? 'स्थायित्व पूर्वानुमान' : 'Stability Timeline'}
            </h3>
            <div className={`p-8 rounded-[3.5rem] ${isDarkMode ? 'bg-white/5 border border-white/5' : 'bg-slate-50 border border-slate-100'} relative overflow-hidden`}>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-cyan-500/10 rounded-2xl flex items-center justify-center text-3xl">🗓️</div>
                  <div>
                    <p className="text-[10px] font-black uppercase opacity-40 tracking-widest">{globalLanguage === 'hi' ? 'अनुमानित शेल्फ जीवन' : 'Estimated Shelf Life'}</p>
                    <p className="text-3xl font-black tracking-tighter uppercase italic text-cyan-500">{expiry}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase opacity-40 tracking-widest">{globalLanguage === 'hi' ? 'ताज़गी' : 'Freshness'}</p>
                  <p className="text-xl font-bold uppercase italic">{analysis?.freshnessStatus ?? 'N/A'}</p>
                </div>
              </div>
              
              {/* Visual Timeline Bar */}
              <div className="h-4 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden flex">
                <div 
                  className={`h-full transition-all duration-1000 ${analysis?.status === 'fresh' ? 'bg-emerald-500 w-[90%]' : analysis?.status === 'consume-soon' ? 'bg-amber-500 w-[40%]' : 'bg-red-500 w-[10%]'}`}
                />
              </div>
              <div className="flex justify-between mt-3 text-[9px] font-black uppercase tracking-widest opacity-30 px-1">
                <span>{globalLanguage === 'hi' ? 'ताज़ा' : 'Fresh'}</span>
                <span>{globalLanguage === 'hi' ? 'खत्म' : 'Expired'}</span>
              </div>
            </div>
          </section>

          {/* Scientific Summary */}
          <section className="space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.6em] opacity-30 flex items-center gap-5">
              <span className="w-12 h-[1px] bg-current" /> Diagnosis Audit
            </h3>
            <div className={`p-10 rounded-[3.5rem] border-l-[12px] ${isHealthy ? 'bg-emerald-500/5 border-emerald-500' : 'bg-red-500/5 border-red-500'}`}>
              <p className="text-2xl font-bold leading-tight tracking-tight italic mb-5">"{healthReason}"</p>
              <div className="h-[1px] bg-current opacity-10 my-8" />
              <p className="text-lg font-medium opacity-60 leading-relaxed italic">
                {globalLanguage === 'hi' ? (translated || 'स्थानीयकरण प्रगति पर है...') : (analysis?.summary ?? "Report pending.")}
              </p>
            </div>
          </section>

          {/* Bio-Prep Instructions */}
          {analysis?.fruitSafetyTips && (
            <div className="bg-amber-400/10 border border-amber-400/20 p-10 rounded-[4rem] flex items-center gap-8 shadow-2xl shadow-amber-400/5">
              <div className="w-20 h-20 bg-amber-400 rounded-[2.5rem] flex items-center justify-center text-5xl shadow-xl shrink-0">🧺</div>
              <div className="flex-1 min-w-0">
                <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-amber-500 mb-2">Biologic Wash Protocol</h4>
                <p className="text-xl font-bold opacity-90 leading-tight italic">{analysis.fruitSafetyTips}</p>
              </div>
            </div>
          )}

          {/* Substance Composition */}
          <section className="space-y-10">
            <h3 className="text-[10px] font-black uppercase tracking-[0.6em] opacity-30 flex items-center gap-5">
              <span className="w-12 h-[1px] bg-current" /> Compound Breakdown
            </h3>
            
            <div className="space-y-6">
              <div className={`p-12 rounded-[4rem] bg-gradient-to-br ${macroColors['calories']} text-white shadow-[0_30px_100px_rgba(244,63,94,0.3)] flex justify-between items-center relative overflow-hidden group`}>
                <div className="relative z-10">
                  <p className="text-[11px] font-black uppercase tracking-[0.4em] opacity-80 mb-3">Energy Matrix</p>
                  <p className="text-7xl font-black tracking-tighter italic font-mono">
                    {nutInfo.calories} <span className="text-2xl not-italic opacity-60">kcal</span>
                  </p>
                </div>
                <div className="w-28 h-28 bg-white/20 rounded-full flex items-center justify-center text-6xl backdrop-blur-3xl shadow-inner">⚡</div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {[
                  { k: 'protein', v: nutInfo.protein },
                  { k: 'carbs', v: nutInfo.carbs },
                  { k: 'fat', v: nutInfo.fat },
                  { k: 'fiber', v: nutInfo.fiber },
                ].map((item) => (
                  <div key={item.k} className={`p-8 rounded-[3rem] border ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} flex flex-col justify-between h-44 relative overflow-hidden group`}>
                    <div className={`absolute bottom-0 left-0 h-2 bg-gradient-to-r ${macroColors[item.k]} transition-all duration-1000`} style={{ width: `${Math.min(100, (Number(item.v) / 50) * 100)}%` }} />
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">{item.k}</span>
                      <div className={`w-5 h-5 rounded-full bg-gradient-to-tr ${macroColors[item.k]} shadow-xl`} />
                    </div>
                    <div className="flex items-baseline gap-3">
                      <span className="text-5xl font-black tracking-tighter italic font-mono">{item.v}</span>
                      <span className="text-xs font-black opacity-20 uppercase tracking-[0.2em]">grams</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Logistic Protocol */}
          <section className={`p-10 rounded-[4rem] border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'} flex items-start gap-8 shadow-sm`}>
            <div className="w-16 h-16 bg-indigo-500/10 rounded-[2rem] flex items-center justify-center text-4xl shrink-0">🌡️</div>
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.4em] opacity-30 mb-2">{globalLanguage === 'hi' ? 'भंडारण प्रोटोकॉल' : 'Storage Protocol'}</h4>
              <p className="text-lg font-semibold opacity-70 leading-relaxed italic">{analysis?.storageAdvice ?? "Stable environment recommended."}</p>
            </div>
          </section>

          {/* Strategic Interface */}
          <div className="space-y-6 pt-12">
            <button 
              onClick={handleAlternatives}
              disabled={loadingAlt}
              className="w-full bg-slate-900 dark:bg-white text-white dark:text-black py-10 rounded-[3.5rem] font-black text-sm uppercase tracking-[0.5em] shadow-3xl flex items-center justify-center gap-6 hover:scale-[1.03] active:scale-95 transition-all"
            >
              {loadingAlt ? (
                <div className="w-8 h-8 border-4 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span className="text-3xl">📍</span>
                  {globalLanguage === 'hi' ? 'सुरक्षित स्रोत' : 'Scout Safe Sources'}
                </>
              )}
            </button>
            <button 
              onClick={onReset}
              className="w-full border-2 border-black/10 dark:border-white/10 py-10 rounded-[3.5rem] font-black text-xs uppercase tracking-[0.5em] opacity-40 hover:opacity-100 transition-all"
            >
              Terminate Scan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
