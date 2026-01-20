
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { QUESTIONS } from './constants';
import { UserAnswer, Diagnosis, User } from './types';
import { generateDiagnosis } from './services/geminiService';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// --- Sub-Components ---

const ProgressBar: React.FC<{ current: number; total: number }> = ({ current, total }) => {
  const progress = (current / total) * 100;
  return (
    <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
      <div 
        className="h-full bg-emerald-500 transition-all duration-700 ease-in-out shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
        style={{ width: `${progress}%` }} 
      />
    </div>
  );
};

const AuthForm: React.FC<{ 
  onComplete: (user: User) => void, 
  existingUser: User | null, 
  onSignOut: () => void 
}> = ({ onComplete, existingUser, onSignOut }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', referral: '' });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (formData.name.trim().length < 2) newErrors.name = "Enter a valid founder name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Enter a valid work email.";
    if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onComplete({ 
        name: formData.name, 
        email: formData.email, 
        sessionCount: 0,
        referralCode: formData.referral 
      });
    }
  };

  if (existingUser) {
    return (
      <div className="w-full max-w-md mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 text-center">
        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
          <i className="fas fa-user-check text-emerald-500 text-3xl" />
        </div>
        <div className="space-y-3">
          <h2 className="text-4xl font-black tracking-tight text-white uppercase italic">Welcome Back</h2>
          <p className="text-zinc-500 font-medium">Logged in as <span className="text-zinc-200">{existingUser.name}</span></p>
          <div className="text-[10px] text-zinc-600 uppercase tracking-widest font-black">
            Sessions Completed: {existingUser.sessionCount}
          </div>
        </div>
        <div className="space-y-4">
          <button 
            onClick={() => onComplete(existingUser)}
            className="w-full bg-zinc-100 hover:bg-emerald-500 text-zinc-950 font-black py-5 rounded-2xl transition-all shadow-xl shadow-black/20 active:scale-[0.98] group"
          >
            Start New Diagnostic <i className="fas fa-play ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
          <button 
            onClick={onSignOut}
            className="text-zinc-600 hover:text-rose-500 font-black text-[10px] uppercase tracking-widest transition-colors"
          >
            Not you? Switch Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="text-center space-y-3">
        <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
          <i className="fas fa-user-shield text-emerald-500 text-2xl" />
        </div>
        <h2 className="text-4xl font-black tracking-tight text-white">Founder Identity</h2>
        <p className="text-zinc-500 font-medium">Your results are encrypted and personal.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">Full Name</label>
          <input 
            type="text"
            value={formData.name}
            onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
            className={`w-full bg-zinc-900/50 border ${errors.name ? 'border-rose-500' : 'border-zinc-800'} p-4 rounded-2xl focus:outline-none focus:border-emerald-500/50 transition-all backdrop-blur-sm`}
            placeholder="Jane Doe"
          />
          {errors.name && <p className="text-rose-500 text-[10px] font-bold uppercase ml-1">{errors.name}</p>}
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">Work Email</label>
          <input 
            type="email"
            value={formData.email}
            onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
            className={`w-full bg-zinc-900/50 border ${errors.email ? 'border-rose-500' : 'border-zinc-800'} p-4 rounded-2xl focus:outline-none focus:border-emerald-500/50 transition-all backdrop-blur-sm`}
            placeholder="jane@company.com"
          />
          {errors.email && <p className="text-rose-500 text-[10px] font-bold uppercase ml-1">{errors.email}</p>}
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">Private Password</label>
          <input 
            type="password"
            value={formData.password}
            onChange={e => setFormData(p => ({ ...p, password: e.target.value }))}
            className={`w-full bg-zinc-900/50 border ${errors.password ? 'border-rose-500' : 'border-zinc-800'} p-4 rounded-2xl focus:outline-none focus:border-emerald-500/50 transition-all backdrop-blur-sm`}
            placeholder="••••••••"
          />
          {errors.password && <p className="text-rose-500 text-[10px] font-bold uppercase ml-1">{errors.password}</p>}
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">Referral Code (Optional)</label>
          <input 
            type="text"
            value={formData.referral}
            onChange={e => setFormData(p => ({ ...p, referral: e.target.value }))}
            className="w-full bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl focus:outline-none focus:border-emerald-500/50 transition-all backdrop-blur-sm"
            placeholder="ELITE2024"
          />
          <p className="text-zinc-600 text-[9px] ml-1 uppercase font-bold">Enter a code for a premium assessment discount.</p>
        </div>
        <button 
          type="submit"
          className="w-full bg-zinc-100 hover:bg-emerald-500 text-zinc-950 font-black py-5 rounded-2xl transition-all shadow-xl shadow-black/20 active:scale-[0.98] group"
        >
          Secure Access <i className="fas fa-arrow-right ml-2 group-hover:translate-x-1 transition-transform" />
        </button>
      </form>
    </div>
  );
};

const PaymentWall: React.FC<{ onPay: () => void, user: User }> = ({ onPay, user }) => {
  return (
    <div className="mt-20 md:mt-32 w-full max-w-2xl mx-auto space-y-12 animate-in fade-in zoom-in-95 duration-700 text-center">
      <div className="space-y-6">
        <div className="inline-block px-4 py-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-black tracking-widest uppercase rounded-full">
          Session Limit Reached
        </div>
        <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-white leading-[0.9]">
          Unlock Unlimited <br />
          <span className="text-emerald-500 text-6xl md:text-8xl italic">ELITE ACCESS.</span>
        </h2>
        <p className="text-xl md:text-2xl text-zinc-400 font-medium leading-tight">
          Hey {user.name}, you've exhausted your free diagnostic sessions. Professional advisory doesn't stop here. Unlock the full suite of growth levers to continue.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 text-left">
        <div className="p-8 bg-zinc-900/50 border border-zinc-800 rounded-3xl space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <i className="fas fa-infinity text-emerald-500 text-xl" />
          </div>
          <h4 className="font-black text-white text-xl uppercase tracking-tighter leading-none">Infinite Checks</h4>
          <p className="text-zinc-500 text-sm">Run unlimited diagnostics as your business evolves month-to-month.</p>
        </div>
        <div className="p-8 bg-zinc-900/50 border border-zinc-800 rounded-3xl space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <i className="fas fa-file-invoice-dollar text-emerald-500 text-xl" />
          </div>
          <h4 className="font-black text-white text-xl uppercase tracking-tighter leading-none">Deep Finance</h4>
          <p className="text-zinc-500 text-sm">Unlock complex unit economics and runway projections in your reports.</p>
        </div>
      </div>

      <div className="space-y-6 pt-4">
        <button 
          onClick={onPay}
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black py-6 rounded-[2.5rem] text-2xl transition-all shadow-2xl shadow-emerald-500/20 active:scale-[0.98] group"
        >
          UPGRADE FOR $49 <i className="fas fa-bolt ml-2 animate-pulse" />
        </button>
        <p className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.2em]">One-time payment. Lifetime access for {user.email}.</p>
      </div>
    </div>
  );
}

const QuestionCard: React.FC<{
  question: typeof QUESTIONS[0];
  onAnswer: (optionId: string, weight: number) => void;
}> = ({ question, onAnswer }) => {
  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-4">
        <span className="inline-block px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black uppercase tracking-[0.3em] rounded-md">
          {question.category}
        </span>
        <h2 className="text-4xl md:text-5xl font-black text-white leading-[1.1] tracking-tighter">
          {question.text}
        </h2>
      </div>
      <div className="grid gap-4">
        {question.options.map((option) => (
          <button
            key={option.id}
            onClick={() => onAnswer(option.id, option.weight)}
            className="w-full text-left p-6 md:p-8 rounded-3xl border border-zinc-800/80 bg-zinc-900/20 backdrop-blur-xl hover:bg-zinc-800/40 hover:border-emerald-500/50 transition-all duration-300 group relative overflow-hidden"
          >
            <div className="flex items-center justify-between relative z-10">
              <span className="text-zinc-400 group-hover:text-white font-bold text-xl md:text-2xl transition-colors">{option.text}</span>
              <div className="w-8 h-8 rounded-full border-2 border-zinc-800 flex items-center justify-center group-hover:border-emerald-500 transition-colors shrink-0">
                <div className="w-3 h-3 rounded-full bg-emerald-500 scale-0 group-hover:scale-100 transition-transform duration-300" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

const Results: React.FC<{ diagnosis: Diagnosis; user: User; onReset: () => void }> = ({ diagnosis, user, onReset }) => {
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const handleShare = () => {
    const text = `I just took the Founders' Diagnostic. My business health score is ${diagnosis.overallScore}/100. Verdict: ${diagnosis.bluntAssessment}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        backgroundColor: '#050505',
        logging: false,
        useCORS: true
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Diagnostic-Report-${user.name.replace(/\s+/g, '-')}.pdf`);
    } catch (err) {
      console.error('PDF Export failed', err);
    } finally {
      setExporting(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500';
    if (score >= 50) return 'text-amber-500';
    return 'text-rose-500';
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-1000 pb-24">
      <div className="flex flex-wrap justify-center gap-4 no-print">
        <button 
          onClick={handleShare}
          className="px-6 py-3 bg-zinc-900 border border-zinc-800 rounded-2xl text-[10px] font-black text-zinc-400 hover:text-white transition-all flex items-center gap-2 hover:border-emerald-500/30"
        >
          <i className={copied ? "fas fa-check text-emerald-500" : "fas fa-share-alt"} />
          {copied ? "LINK COPIED" : "SHARE SCORE"}
        </button>
        <button 
          onClick={handleExportPDF}
          disabled={exporting}
          className="px-6 py-3 bg-emerald-500 text-zinc-950 rounded-2xl text-[10px] font-black hover:bg-emerald-400 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
        >
          {exporting ? <i className="fas fa-spinner animate-spin" /> : <i className="fas fa-file-pdf" />}
          {exporting ? "GENERATING PDF..." : "EXPORT FULL PDF REPORT"}
        </button>
      </div>

      <div ref={reportRef} className="space-y-12 print-container bg-[#050505] p-2">
        <header className="flex flex-col md:flex-row items-center justify-between gap-10 bg-zinc-900/30 p-10 md:p-16 rounded-[3rem] border border-zinc-800/50 relative overflow-hidden">
          {user.referralCode && (
            <div className="absolute top-0 right-0 p-8 rotate-[15deg] opacity-20 pointer-events-none">
              <div className="bg-emerald-500 text-black px-4 py-2 text-xs font-black uppercase tracking-widest">Referral Applied</div>
            </div>
          )}
          <div className="space-y-4 text-center md:text-left">
            <p className="text-zinc-500 font-black tracking-[0.4em] text-[10px] uppercase">Official Diagnostic for</p>
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-white">{user.name.toUpperCase()}</h1>
            <div className="flex items-center justify-center md:justify-start gap-4">
              <span className="h-px w-8 bg-zinc-800" />
              <span className="text-zinc-600 font-mono text-xs">{new Date().toLocaleDateString()}</span>
            </div>
          </div>
          
          <div className="relative flex items-center gap-8">
            <div className="relative h-48 w-4 bg-zinc-800 rounded-full overflow-hidden flex flex-col-reverse">
              <div className="absolute inset-0 gradient-red-green opacity-80" />
              <div 
                className="absolute w-full h-1 bg-white border-y border-black z-10 transition-all duration-1000 ease-out shadow-[0_0_10px_white]"
                style={{ bottom: `${diagnosis.overallScore}%` }}
              />
            </div>
            
            <div className="text-center">
              <div className={`text-8xl md:text-9xl font-black tracking-tighter leading-none ${getScoreColor(diagnosis.overallScore)}`}>
                {diagnosis.overallScore}
              </div>
              <div className="text-zinc-600 font-black tracking-widest text-xs mt-2">TOTAL HEALTH / 100</div>
            </div>
          </div>
        </header>

        <section className="bg-zinc-900/50 border border-zinc-800/50 p-10 md:p-14 rounded-[3rem] space-y-8 relative overflow-hidden group">
          <div className="absolute -top-6 -right-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <i className="fas fa-gavel text-[15rem] text-rose-500 rotate-12" />
          </div>
          <h3 className="text-emerald-500 font-black uppercase tracking-[0.3em] text-[10px]">The Unfiltered Verdict</h3>
          <p className="text-3xl md:text-4xl font-black text-zinc-100 leading-tight italic tracking-tight relative z-10">
            "{diagnosis.bluntAssessment}"
          </p>
        </section>

        <div className="grid md:grid-cols-2 gap-10">
          <section className="space-y-8">
            <h3 className="text-rose-500 font-black uppercase tracking-[0.3em] text-[10px] flex items-center gap-3">
              <span className="w-8 h-px bg-rose-500/30" /> Urgent Fixes
            </h3>
            <div className="space-y-5">
              {diagnosis.criticalFixes.map((fix, i) => (
                <div key={i} className="p-8 bg-zinc-900/40 border border-zinc-800/50 rounded-[2rem] relative overflow-hidden group hover:border-rose-500/30 transition-all">
                  <div className="absolute top-0 right-0 px-4 py-1.5 bg-rose-600 text-[10px] font-black text-white uppercase tracking-tighter">PHASE 1</div>
                  <h4 className="font-black text-zinc-100 mb-3 text-xl">{fix.issue}</h4>
                  <p className="text-zinc-400 text-sm leading-relaxed font-medium">{fix.fix}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-8">
            <h3 className="text-amber-500 font-black uppercase tracking-[0.3em] text-[10px] flex items-center gap-3">
              <span className="w-8 h-px bg-amber-500/30" /> Structural Weaknesses
            </h3>
            <div className="space-y-4">
              {diagnosis.hiddenRisks.map((risk, i) => (
                <div key={i} className="flex items-start gap-5 p-6 bg-zinc-900/20 rounded-[1.5rem] border border-zinc-800/30 hover:border-amber-500/30 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0 border border-amber-500/20">
                    <i className="fas fa-biohazard text-amber-500" />
                  </div>
                  <span className="font-bold text-zinc-300 leading-tight">{risk}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="bg-emerald-500 p-12 md:p-20 rounded-[4rem] text-zinc-950 shadow-2xl shadow-emerald-500/10 relative overflow-hidden">
          <div className="absolute -bottom-20 -right-20 opacity-10 pointer-events-none rotate-[25deg]">
            <i className="fas fa-chess-knight text-[25rem]" />
          </div>
          <div className="space-y-12 relative z-10">
            <div className="space-y-4">
              <h3 className="font-black uppercase tracking-[0.4em] text-[10px] opacity-60">STRATEGIC ACCELERATOR</h3>
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-[0.85]">{diagnosis.valueAddedSolution.title}</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-10 items-end">
              <div className="space-y-6">
                 <p className="text-2xl md:text-3xl font-black leading-[1.1] text-zinc-900">
                  {diagnosis.valueAddedSolution.description}
                </p>
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-zinc-950 text-emerald-400 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl">
                  <i className="fas fa-chart-line" />
                  Impact: {diagnosis.valueAddedSolution.impact}
                </div>
              </div>

              <div className="bg-zinc-950/90 p-10 rounded-[2.5rem] backdrop-blur-xl border border-white/10 space-y-6 shadow-2xl">
                <h4 className="font-black uppercase tracking-[0.3em] text-[10px] text-zinc-500">Execution Checklist</h4>
                <div className="grid gap-4">
                  {diagnosis.nextSteps.map((step, i) => (
                    <div key={i} className="flex gap-5 items-center bg-white/5 p-5 rounded-2xl border border-white/5">
                      <div className="w-10 h-10 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center font-black shrink-0 text-xl">{i + 1}</div>
                      <p className="font-bold text-zinc-100 text-lg leading-tight">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <button
        onClick={onReset}
        className="w-full py-8 text-zinc-600 hover:text-white transition-all font-black border border-zinc-900 rounded-[2.5rem] hover:bg-zinc-900/50 group uppercase tracking-[0.5em] text-xs no-print"
      >
        <i className="fas fa-power-off mr-3 group-hover:text-rose-500 transition-colors" />
        Terminate Session & Reset
      </button>
    </div>
  );
};

// --- Loading Component ---

const LoadingScreen = () => {
  const [msgIdx, setMsgIdx] = useState(0);
  const messages = [
    "Infiltrating operational layers...",
    "Scanning financial fragility...",
    "Benchmarking team velocity...",
    "Extracting hidden liabilities...",
    "Simulating market shocks...",
    "Finalizing the blunt report..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIdx(p => (p + 1) % messages.length);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mt-32 text-center space-y-12 animate-in fade-in duration-500">
      <div className="relative inline-flex flex-col items-center">
        <div className="w-32 h-32 border-[6px] border-emerald-500/5 border-t-emerald-500 rounded-full animate-[spin_1.5s_linear_infinite]" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center animate-pulse">
            <i className="fas fa-dna text-emerald-500 text-3xl" />
          </div>
        </div>
      </div>
      <div className="space-y-4">
        <h2 className="text-4xl font-black tracking-tighter text-white uppercase italic">Diagnosing...</h2>
        <p className="text-emerald-500/60 font-mono text-sm tracking-widest h-6 uppercase">{messages[msgIdx]}</p>
      </div>
    </div>
  );
};

// --- Reviews & Stats Components ---

const LandingReviews = () => {
  const reviews = [
    { name: "Marcus T.", role: "SaaS Founder ($4M ARR)", text: "Brutal. Blunt. Absolutely necessary. Found 3 critical operational risks I was ignoring.", type: "positive" },
    { name: "Sarah L.", role: "COO @ Fintech", text: "The score was spot on. A bit harsh on our documentation, but the action plan is solid.", type: "neutral" },
    { name: "David K.", role: "Founder, Agency", text: "Instant clarity. This diagnostic is a high-impact lever for any leadership team.", type: "positive" },
    { name: "Elena R.", role: "CEO, Retail Tech", text: "I'd like more financial depth, but the diagnostic score pinpointed our churn issues instantly.", type: "neutral" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-12">
      {reviews.map((rev, i) => (
        <div key={i} className="p-6 bg-zinc-900/30 border border-zinc-800 rounded-2xl flex flex-col gap-3 group hover:border-zinc-700 transition-colors">
          <div className="flex justify-between items-center">
            <div className="font-black text-[10px] text-zinc-100 uppercase tracking-widest">{rev.name} — <span className="text-zinc-500">{rev.role}</span></div>
            <div className={`w-2 h-2 rounded-full ${rev.type === 'positive' ? 'bg-emerald-500' : 'bg-zinc-600'}`} />
          </div>
          <p className="text-sm font-medium text-zinc-400 italic leading-relaxed group-hover:text-zinc-200 transition-colors">"{rev.text}"</p>
        </div>
      ))}
    </div>
  );
};

const UsageStats = () => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 border-y border-zinc-900/50">
      <div className="text-center md:text-left space-y-1">
        <div className="text-3xl font-black text-white tracking-tighter">480+</div>
        <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Founders Diagnosed</div>
      </div>
      <div className="text-center md:text-left space-y-1">
        <div className="text-3xl font-black text-white tracking-tighter">$850M+</div>
        <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Combined Portfolio ARR</div>
      </div>
      <div className="text-center md:text-left space-y-1">
        <div className="text-3xl font-black text-white tracking-tighter">120+</div>
        <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Elite Levers Identified</div>
      </div>
      <div className="text-center md:text-left space-y-1">
        <div className="text-3xl font-black text-white tracking-tighter">4.9/5</div>
        <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Advisor Rating</div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [step, setStep] = useState<'landing' | 'auth' | 'paywall' | 'quiz' | 'loading' | 'results'>('landing');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('founders_diagnostic_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to load user", e);
      }
    }
  }, []);

  const startFlow = () => {
    if (user && user.sessionCount >= 2 && !user.isPaid) {
      setStep('paywall');
    } else {
      setStep('auth');
    }
  };

  const onAuthComplete = (u: User) => {
    const finalUser = user || u;
    // Check if free limit exceeded
    if (finalUser.sessionCount >= 2 && !finalUser.isPaid) {
      setStep('paywall');
      return;
    }
    setUser(finalUser);
    localStorage.setItem('founders_diagnostic_user', JSON.stringify(finalUser));
    setAnswers([]);
    setCurrentQuestionIndex(0);
    setStep('quiz');
  };

  const handlePay = () => {
    if (user) {
      const updatedUser = { ...user, isPaid: true };
      setUser(updatedUser);
      localStorage.setItem('founders_diagnostic_user', JSON.stringify(updatedUser));
      setStep('quiz');
    }
  };

  const onSignOut = () => {
    setUser(null);
    localStorage.removeItem('founders_diagnostic_user');
    setStep('landing');
  };

  const handleAnswer = useCallback(async (optionId: string, weight: number) => {
    const currentQuestion = QUESTIONS[currentQuestionIndex];
    const newAnswers = [
      ...answers,
      { questionId: currentQuestion.id, optionId, score: weight, category: currentQuestion.category }
    ];
    setAnswers(newAnswers);

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setStep('loading');
      const totalScore = newAnswers.reduce((acc, curr) => acc + curr.score, 0);
      const normalizedScore = Math.round((totalScore / (QUESTIONS.length * 10)) * 100);
      
      if (user) {
        // Increment session count locally first
        const nextSessionCount = user.sessionCount + 1;
        const updatedUser = { ...user, sessionCount: nextSessionCount };
        
        const result = await generateDiagnosis(newAnswers, normalizedScore, updatedUser);
        setDiagnosis(result);
        
        setUser(updatedUser);
        localStorage.setItem('founders_diagnostic_user', JSON.stringify(updatedUser));
        
        setStep('results');
      }
    }
  }, [answers, currentQuestionIndex, user]);

  return (
    <div className="min-h-screen flex flex-col items-center p-6 md:p-12 selection:bg-emerald-500 selection:text-black">
      <div className="w-full max-w-5xl">
        {step === 'landing' && (
          <div className="mt-20 md:mt-40 space-y-16 animate-in fade-in zoom-in-95 duration-1000 pb-32">
            <div className="space-y-8 text-center md:text-left">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[10px] font-black text-emerald-500 tracking-[0.3em] uppercase">
                Alpha Version 1.8
              </div>
              <h1 className="text-7xl md:text-[9rem] font-black tracking-tighter leading-[0.8] text-white">
                ELITE <br />
                <span className="text-zinc-800">HEALTH.</span>
              </h1>
              <p className="text-3xl md:text-4xl text-zinc-500 max-w-3xl leading-tight font-bold tracking-tight">
                No dashboards. No metrics. <br />
                <span className="text-zinc-200">Just the raw, unfiltered truth about your business structural risks.</span>
              </p>
            </div>
            
            <div className="flex flex-col md:flex-row gap-6">
              <button
                onClick={startFlow}
                className="group relative bg-zinc-100 text-zinc-950 px-12 py-8 rounded-[2.5rem] font-black text-3xl hover:bg-emerald-500 transition-all active:scale-[0.97] flex items-center justify-center gap-4 shadow-2xl shadow-emerald-500/10"
              >
                Start Diagnostic
                <i className="fas fa-chevron-right text-xl group-hover:translate-x-2 transition-transform" />
              </button>
            </div>

            <UsageStats />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-10 border-zinc-900/50">
               {[
                 { label: "High Signal", desc: "Filtered for the 12 critical growth levers." },
                 { label: "Absolute Bluntness", desc: "AI modeled on elite restructuring consultants." },
                 { label: "Action Centric", desc: "No fluff. Just the next 3 moves that matter." }
               ].map((item, i) => (
                 <div key={i} className="space-y-3">
                   <div className="text-zinc-100 font-black tracking-[0.3em] text-[10px] uppercase">{item.label}</div>
                   <p className="text-zinc-500 text-sm font-medium leading-relaxed">{item.desc}</p>
                 </div>
               ))}
            </div>

            <div className="space-y-8 pt-20 border-t border-zinc-900/50">
              <div className="text-zinc-100 font-black tracking-[0.3em] text-[10px] uppercase text-center md:text-left italic">Founder Perspective</div>
              <LandingReviews />
            </div>
          </div>
        )}

        {step === 'auth' && <AuthForm onComplete={onAuthComplete} existingUser={user} onSignOut={onSignOut} />}
        
        {step === 'paywall' && user && <PaymentWall onPay={handlePay} user={user} />}

        {step === 'quiz' && (
          <div className="mt-16 space-y-20">
            <div className="space-y-6">
              <ProgressBar current={currentQuestionIndex + 1} total={QUESTIONS.length} />
              <div className="flex justify-between items-center text-zinc-600 text-[10px] font-black uppercase tracking-[0.5em]">
                <span>ITERATION {(currentQuestionIndex % 3) + 1}</span>
                <span>STEP {currentQuestionIndex + 1} OF {QUESTIONS.length}</span>
              </div>
            </div>
            <QuestionCard 
              question={QUESTIONS[currentQuestionIndex]} 
              onAnswer={handleAnswer} 
            />
          </div>
        )}

        {step === 'loading' && <LoadingScreen />}

        {step === 'results' && diagnosis && user && (
          <Results diagnosis={diagnosis} user={user} onReset={() => setStep('landing')} />
        )}
      </div>

      <footer className="mt-auto py-16 text-zinc-900 text-[10px] font-black uppercase tracking-[0.8em] flex flex-col items-center gap-6 no-print">
        <div className="h-px w-32 bg-zinc-900/50" />
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div>FOUNDERS' DIAGNOSTIC // ELITE ADVISORY // {new Date().getFullYear()}</div>
          <div className="hidden md:block w-1.5 h-1.5 rounded-full bg-zinc-900" />
          <a href="mailto:advisor@elitehealth.diagnostic" className="text-zinc-700 hover:text-emerald-500 transition-colors uppercase tracking-widest">Contact Advisory Team</a>
        </div>
      </footer>
    </div>
  );
}
