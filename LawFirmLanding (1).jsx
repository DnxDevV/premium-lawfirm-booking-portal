import { useState, useEffect, useRef } from "react";
import {
  Scale, Shield, Building2, Users, Star, ChevronRight, ChevronLeft,
  X, Check, Calendar, Clock, Phone, Mail, User, FileText, Menu,
  Award, Briefcase, BookOpen, Gavel, ArrowRight, Quote, MapPin,
  CheckCircle, Download, ExternalLink, ChevronDown, Lock, Wifi
} from "lucide-react";

/* ─── LocalStorage key constant ─── */
const LS_DRAFT_KEY = "hgv_consultation_draft";

/* ─────────────────────────── DATA ─────────────────────────── */
const PRACTICES = [
  {
    id: "corporate",
    icon: Building2,
    title: "Corporate Law",
    desc: "M&A advisory, contract structuring, and full-spectrum corporate governance for enterprises of every scale.",
    color: "#D4AF37",
  },
  {
    id: "family",
    icon: Users,
    title: "Family Law",
    desc: "Compassionate counsel in divorce, custody, and estate planning — protecting what matters most.",
    color: "#C9A227",
  },
  {
    id: "criminal",
    icon: Gavel,
    title: "Criminal Defense",
    desc: "Aggressive, strategic defense in state and federal courts with an unbroken record of acquittals.",
    color: "#B8922A",
  },
  {
    id: "ip",
    icon: BookOpen,
    title: "Intellectual Property",
    desc: "Patent prosecution, trademark registration, and IP litigation to fortify your creative and commercial assets.",
    color: "#D4AF37",
  },
  {
    id: "civil",
    icon: Scale,
    title: "Civil Litigation",
    desc: "Precision-engineered litigation strategy from discovery through trial and appeal.",
    color: "#C9A227",
  },
  {
    id: "realestate",
    icon: MapPin,
    title: "Real Estate",
    desc: "High-value property transactions, zoning disputes, and developer counsel across commercial portfolios.",
    color: "#B8922A",
  },
];

const ATTORNEYS = [
  {
    id: "a1",
    name: "Jonathan R. Hargrove",
    title: "Managing Partner",
    practice: "Corporate Law & Litigation",
    years: "28 Years",
    education: "Harvard Law School, J.D. 1996",
    bar: "NY, CA, DC Bar",
    wins: "340+ Cases",
    bio: "Former U.S. Attorney turned elite private counsel. Jonathan has led transactions exceeding $4B and secured landmark acquittals in federal courts.",
    initials: "JH",
    gradient: "from-slate-700 to-slate-900",
  },
  {
    id: "a2",
    name: "Sophia L. Whitmore",
    title: "Senior Partner",
    practice: "Intellectual Property",
    years: "19 Years",
    education: "Yale Law School, J.D. 2005",
    bar: "NY, USPTO Registered",
    wins: "200+ Patents",
    bio: "Sophia has architected IP portfolios for Fortune 100 companies and Silicon Valley unicorns, with a 98% patent grant rate.",
    initials: "SW",
    gradient: "from-amber-900 to-slate-900",
  },
  {
    id: "a3",
    name: "Marcus T. Delacroix",
    title: "Partner",
    practice: "Criminal Defense",
    years: "15 Years",
    education: "Columbia Law School, J.D. 2009",
    bar: "NY, NJ, CT Bar",
    wins: "95% Acquittal Rate",
    bio: "A former prosecutor with unparalleled insight into trial strategy. Marcus has secured complete acquittals in 47 consecutive jury trials.",
    initials: "MD",
    gradient: "from-slate-800 to-slate-950",
  },
];

const TESTIMONIALS = [
  {
    text: "Hargrove & Associates navigated our $800M acquisition with extraordinary precision. Their foresight and execution were unmatched by any firm we've worked with.",
    name: "Richard T.",
    role: "CEO, Meridian Capital Group",
    rating: 5,
  },
  {
    text: "Sophia Whitmore's work on our patent portfolio was transformational. We went from zero protection to a fortress of 34 patents in 18 months.",
    name: "Priya K.",
    role: "CTO, NovaTech Labs",
    rating: 5,
  },
  {
    text: "Facing federal charges felt impossible. Marcus Delacroix dismantled the prosecution piece by piece. Not guilty on all counts. I owe him everything.",
    name: "Anonymous",
    role: "Criminal Defense Client",
    rating: 5,
  },
  {
    text: "The family law team handled our custody case with both legal mastery and genuine compassion. The outcome exceeded our highest expectations.",
    name: "Sarah M.",
    role: "Family Law Client",
    rating: 5,
  },
];

const TIME_SLOTS = ["9:00 AM", "9:45 AM", "10:30 AM", "11:15 AM", "2:00 PM", "2:45 PM", "3:30 PM", "4:15 PM"];

function generateCalendar(year, month) {
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let d = 1; d <= days; d++) {
    const date = new Date(year, month, d);
    cells.push({ day: d, date, isPast: date < today, isWeekend: date.getDay() === 0 || date.getDay() === 6 });
  }
  return cells;
}

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

/* ─────────────────────────── STYLES ─────────────────────────── */
const goldBtn = "bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold transition-all duration-200 shadow-lg hover:shadow-amber-500/30";
const outlineBtn = "border border-amber-500/60 text-amber-400 hover:bg-amber-500/10 transition-all duration-200";
const inputCls = "w-full bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 rounded-lg px-4 py-3 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 transition-all";

/* ─────────────────────────── LOADING MESSAGES ─────────────────────────── */
const LOADING_STEPS = [
  { icon: Lock,    text: "Encrypting client data..."              },
  { icon: Shield,  text: "Securing your confidential connection..." },
  { icon: Wifi,    text: "Reaching our scheduling servers..."      },
  { icon: Check,   text: "Finalising your booking..."             },
];

/* ─────────────────────────── BOOKING MODAL ─────────────────────────── */
function BookingModal({ isOpen, onClose, prefill }) {
  const [step, setStep]               = useState(1);
  const [practice, setPractice]       = useState(prefill?.practice || "");
  const [attorney, setAttorney]       = useState(prefill?.attorney || "");
  const [isLoading, setIsLoading]     = useState(false);
  const [loadMsgIdx, setLoadMsgIdx]   = useState(0);
  const [bookingRef, setBookingRef]   = useState("");

  const today = new Date();
  const [calMonth, setCalMonth]       = useState(today.getMonth());
  const [calYear, setCalYear]         = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");

  /* ── LocalStorage: initialise form from saved draft ── */
  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem(LS_DRAFT_KEY);
      return saved ? JSON.parse(saved) : { name: "", email: "", phone: "", summary: "" };
    } catch {
      return { name: "", email: "", phone: "", summary: "" };
    }
  });

  const [errors, setErrors] = useState({});

  /* ── LocalStorage: persist form draft on every change ── */
  useEffect(() => {
    try { localStorage.setItem(LS_DRAFT_KEY, JSON.stringify(form)); } catch {}
  }, [form]);

  useEffect(() => {
    if (prefill?.practice) setPractice(prefill.practice);
    if (prefill?.attorney) setAttorney(prefill.attorney);
  }, [prefill]);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedDate(null);
      setSelectedTime("");
      setErrors({});
      setIsLoading(false);
      setLoadMsgIdx(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const cells = generateCalendar(calYear, calMonth);

  const validateStep3 = () => {
    const e = {};
    if (!form.name.trim())               e.name  = "Name is required";
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email required";
    if (!form.phone.trim())              e.phone  = "Phone is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ── Confirm booking: run loading sequence then advance ── */
  const handleConfirm = () => {
    if (!validateStep3()) return;

    setIsLoading(true);
    setLoadMsgIdx(0);

    // Cycle through loading messages every ~450 ms
    const msgInterval = setInterval(() => {
      setLoadMsgIdx(prev => {
        if (prev >= LOADING_STEPS.length - 1) { clearInterval(msgInterval); return prev; }
        return prev + 1;
      });
    }, 450);

    // After 1.9 s: clear draft, generate ref, advance to step 4
    setTimeout(() => {
      clearInterval(msgInterval);
      try { localStorage.removeItem(LS_DRAFT_KEY); } catch {}
      setBookingRef("HGV-" + Math.random().toString(36).substr(2, 6).toUpperCase());
      setIsLoading(false);
      setStep(4);
    }, 1900);
  };

  const goNext = () => {
    if (step === 3) { handleConfirm(); return; }
    setStep(s => s + 1);
  };

  const stepLabels = ["Practice & Attorney", "Date & Time", "Your Details", "Confirmed"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backdropFilter: "blur(8px)", background: "rgba(0,0,0,0.75)" }}>
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl" style={{ background: "linear-gradient(145deg,#0f172a,#1e293b)", border: "1px solid rgba(212,175,55,0.2)" }}>
        
        {/* ── LOADING OVERLAY ── */}
        {isLoading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl"
            style={{ background: "linear-gradient(145deg,rgba(10,15,30,0.97),rgba(15,23,42,0.99))" }}>
            
            {/* Outer pulse rings */}
            <div className="relative flex items-center justify-center mb-8">
              <div className="absolute w-36 h-36 rounded-full border border-amber-500/10 animate-ping" style={{ animationDuration: "2s" }} />
              <div className="absolute w-28 h-28 rounded-full border border-amber-500/20 animate-ping" style={{ animationDuration: "1.5s", animationDelay: "0.3s" }} />
              
              {/* Spinning arc ring */}
              <div className="w-20 h-20 relative">
                <svg className="w-full h-full" style={{ animation: "spin-slow 1.2s linear infinite" }} viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(212,175,55,0.12)" strokeWidth="3" />
                  <circle cx="40" cy="40" r="34" fill="none" stroke="url(#goldArc)" strokeWidth="3"
                    strokeLinecap="round" strokeDasharray="80 134" strokeDashoffset="0" />
                  <defs>
                    <linearGradient id="goldArc" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
                      <stop offset="100%" stopColor="#F5D76E" />
                    </linearGradient>
                  </defs>
                </svg>
                {/* Inner icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  {(() => { const IC = LOADING_STEPS[loadMsgIdx].icon; return <IC size={22} className="text-amber-400" style={{ filter: "drop-shadow(0 0 8px rgba(212,175,55,0.6))" }} />; })()}
                </div>
              </div>
            </div>

            {/* Cycling status text */}
            <p className="text-amber-300 font-semibold text-lg mb-2" style={{ fontFamily: "'Playfair Display',serif", minHeight: "1.75rem" }}>
              {LOADING_STEPS[loadMsgIdx].text}
            </p>
            <p className="text-slate-600 text-xs tracking-widest uppercase">Please wait</p>

            {/* Progress bar */}
            <div className="mt-8 w-48 h-0.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ background: "linear-gradient(90deg,#D4AF37,#F5D76E)", animation: "progress-fill 1.9s ease-out forwards" }} />
            </div>
          </div>
        )}

        {/* Header */}
        <div className={`sticky top-0 z-10 px-6 pt-6 pb-4 transition-opacity duration-300 ${isLoading ? "opacity-0 pointer-events-none" : "opacity-100"}`} style={{ background: "linear-gradient(to bottom,#0f172a,#0f172aee)" }}>
          <div className="flex justify-between items-start mb-5">
            <div>
              <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "'Playfair Display',serif" }}>Book a Consultation</h2>
              <p className="text-slate-400 text-sm mt-0.5">Confidential • No Obligation • 45-Minute Session</p>
            </div>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-700">
              <X size={20} />
            </button>
          </div>
          {/* Step indicator */}
          <div className="flex items-center gap-0">
            {stepLabels.map((label, i) => (
              <div key={i} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${i + 1 < step ? "bg-amber-500 text-slate-900" : i + 1 === step ? "bg-amber-500 text-slate-900 ring-4 ring-amber-500/20" : "bg-slate-700 text-slate-400"}`}>
                    {i + 1 < step ? <Check size={14} /> : i + 1}
                  </div>
                  <span className={`text-[10px] mt-1 hidden sm:block whitespace-nowrap ${i + 1 === step ? "text-amber-400" : "text-slate-600"}`}>{label}</span>
                </div>
                {i < stepLabels.length - 1 && <div className={`h-px flex-1 mx-1 transition-all duration-500 ${i + 1 < step ? "bg-amber-500" : "bg-slate-700"}`} />}
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 pb-6">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Practice Area</label>
                <div className="grid grid-cols-2 gap-2">
                  {PRACTICES.map(p => (
                    <button key={p.id} onClick={() => setPractice(p.id)}
                      className={`p-3 rounded-xl border text-left transition-all duration-200 ${practice === p.id ? "border-amber-500 bg-amber-500/10" : "border-slate-700 hover:border-slate-500 bg-slate-800/40"}`}>
                      <p.icon size={16} className={practice === p.id ? "text-amber-400" : "text-slate-500"} />
                      <p className={`mt-1.5 text-sm font-medium ${practice === p.id ? "text-amber-300" : "text-slate-300"}`}>{p.title}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Preferred Attorney <span className="text-slate-500 font-normal">(optional)</span></label>
                <div className="space-y-2">
                  {ATTORNEYS.map(a => (
                    <button key={a.id} onClick={() => setAttorney(attorney === a.id ? "" : a.id)}
                      className={`w-full p-3 rounded-xl border text-left flex items-center gap-3 transition-all duration-200 ${attorney === a.id ? "border-amber-500 bg-amber-500/10" : "border-slate-700 hover:border-slate-500 bg-slate-800/40"}`}>
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 bg-gradient-to-br ${a.gradient} text-amber-300`}>{a.initials}</div>
                      <div>
                        <p className={`font-medium text-sm ${attorney === a.id ? "text-amber-300" : "text-slate-300"}`}>{a.name}</p>
                        <p className="text-slate-500 text-xs">{a.practice}</p>
                      </div>
                      {attorney === a.id && <Check size={14} className="ml-auto text-amber-400" />}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={goNext} disabled={!practice} className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${practice ? goldBtn : "bg-slate-700 text-slate-500 cursor-not-allowed"}`}>
                Continue <ArrowRight size={16} />
              </button>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-5">
              {/* Calendar */}
              <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4">
                <div className="flex items-center justify-between mb-4">
                  <button onClick={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(y => y-1); } else setCalMonth(m => m-1); }} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"><ChevronLeft size={16} /></button>
                  <span className="text-white font-semibold text-sm">{MONTHS[calMonth]} {calYear}</span>
                  <button onClick={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(y => y+1); } else setCalMonth(m => m+1); }} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"><ChevronRight size={16} /></button>
                </div>
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => <div key={d} className="text-center text-[10px] text-slate-500 font-medium py-1">{d}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {cells.map((cell, i) => {
                    if (!cell) return <div key={`e-${i}`} />;
                    const isSelected = selectedDate && selectedDate.getTime() === cell.date.getTime();
                    const disabled = cell.isPast || cell.isWeekend;
                    return (
                      <button key={i} disabled={disabled}
                        onClick={() => { setSelectedDate(cell.date); setSelectedTime(""); }}
                        className={`aspect-square rounded-lg text-xs font-medium transition-all duration-150 ${isSelected ? "bg-amber-500 text-slate-900 font-bold" : disabled ? "text-slate-700 cursor-not-allowed" : "text-slate-300 hover:bg-slate-700 hover:text-white"}`}>
                        {cell.day}
                      </button>
                    );
                  })}
                </div>
              </div>
              {/* Time slots */}
              {selectedDate && (
                <div>
                  <p className="text-slate-400 text-sm mb-2">Available slots for <span className="text-amber-400 font-medium">{selectedDate.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}</span></p>
                  <div className="grid grid-cols-4 gap-2">
                    {TIME_SLOTS.map(t => (
                      <button key={t} onClick={() => setSelectedTime(t)}
                        className={`py-2 rounded-lg text-xs font-medium border transition-all duration-150 ${selectedTime === t ? "border-amber-500 bg-amber-500/20 text-amber-300" : "border-slate-700 text-slate-400 hover:border-slate-500 hover:text-white"}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className={`flex-1 py-3 rounded-xl text-sm font-medium ${outlineBtn}`}>Back</button>
                <button onClick={goNext} disabled={!selectedDate || !selectedTime} className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 ${selectedDate && selectedTime ? goldBtn : "bg-slate-700 text-slate-500 cursor-not-allowed"}`}>
                  Continue <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-3 text-sm">
                <Calendar size={15} className="text-amber-400 flex-shrink-0" />
                <span className="text-amber-300">{selectedDate?.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})} at {selectedTime}</span>
              </div>
              <div className="space-y-3">
                <div>
                  <input className={inputCls} placeholder="Full Name *" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} />
                  {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                </div>
                <div>
                  <input className={inputCls} placeholder="Email Address *" type="email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} />
                  {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                </div>
                <div>
                  <input className={inputCls} placeholder="Phone Number *" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} />
                  {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                </div>
                <textarea className={`${inputCls} resize-none`} rows={4} placeholder="Brief Case Summary (confidential)" value={form.summary} onChange={e => setForm(f => ({...f, summary: e.target.value}))} />
              </div>
              <p className="text-slate-600 text-xs flex items-start gap-1.5"><Shield size={12} className="mt-0.5 flex-shrink-0" />All information is protected under attorney-client privilege and will not be shared with third parties.</p>
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} disabled={isLoading} className={`flex-1 py-3 rounded-xl text-sm font-medium ${outlineBtn}`}>Back</button>
                <button onClick={goNext} disabled={isLoading}
                  className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 ${goldBtn}`}>
                  Confirm Booking <Check size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4 - Confirmation */}
          {step === 4 && (
            <div className="text-center py-4 space-y-6">
              <div className="relative">
                <div className="w-20 h-20 mx-auto rounded-full bg-amber-500/20 border-2 border-amber-500 flex items-center justify-center" style={{ boxShadow: "0 0 40px rgba(212,175,55,0.3)" }}>
                  <CheckCircle size={36} className="text-amber-400" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center animate-ping">
                  <div className="w-20 h-20 rounded-full border border-amber-500/20" />
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display',serif" }}>Consultation Confirmed</h3>
                <p className="text-slate-400 text-sm">Your booking reference: <span className="text-amber-400 font-mono">{bookingRef}</span></p>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-5 text-left space-y-3">
                <div className="flex items-center gap-3 text-sm"><Calendar size={16} className="text-amber-400 flex-shrink-0" /><div><p className="text-slate-400 text-xs">Date & Time</p><p className="text-white font-medium">{selectedDate?.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})} at {selectedTime}</p></div></div>
                <div className="border-t border-slate-700" />
                <div className="flex items-center gap-3 text-sm"><Scale size={16} className="text-amber-400 flex-shrink-0" /><div><p className="text-slate-400 text-xs">Practice Area</p><p className="text-white font-medium">{PRACTICES.find(p => p.id === practice)?.title}</p></div></div>
                {attorney && <><div className="border-t border-slate-700" /><div className="flex items-center gap-3 text-sm"><User size={16} className="text-amber-400 flex-shrink-0" /><div><p className="text-slate-400 text-xs">Attorney</p><p className="text-white font-medium">{ATTORNEYS.find(a => a.id === attorney)?.name}</p></div></div></>}
                <div className="border-t border-slate-700" />
                <div className="flex items-center gap-3 text-sm"><Mail size={16} className="text-amber-400 flex-shrink-0" /><div><p className="text-slate-400 text-xs">Confirmation sent to</p><p className="text-white font-medium">{form.email}</p></div></div>
              </div>
              <div className="bg-slate-800/40 rounded-xl p-4 text-left">
                <p className="text-amber-400 font-semibold text-sm mb-2">Next Steps</p>
                {["Confirmation email with calendar invite sent within 15 minutes","Secure client intake form will be shared 24 hours prior","Join via video link or visit our offices at 1221 Avenue of the Americas, NYC"].map((s,i) => (
                  <div key={i} className="flex items-start gap-2 text-slate-400 text-xs mb-2">
                    <div className="w-4 h-4 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center flex-shrink-0 mt-0.5 text-amber-400 font-bold" style={{ fontSize: 9 }}>{i+1}</div>
                    {s}
                  </div>
                ))}
              </div>
              <button onClick={onClose} className={`w-full py-3 rounded-xl font-bold text-sm ${goldBtn}`}>Done</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── MAIN APP ─────────────────────────── */
export default function LawFirmLanding() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalPrefill, setModalPrefill] = useState({});
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(a => (a + 1) % TESTIMONIALS.length), 5000);
    return () => clearInterval(t);
  }, []);

  const openModal = (prefill = {}) => { setModalPrefill(prefill); setModalOpen(true); };

  return (
    <div className="min-h-screen text-white antialiased" style={{ background: "#0a0f1e", fontFamily: "'DM Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0a0f1e; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
        html { scroll-behavior: smooth; }
        .gold-text { background: linear-gradient(135deg, #D4AF37, #F5D76E, #C9A227); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .card-hover { transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease; }
        .card-hover:hover { transform: translateY(-4px); box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
        .shine-btn { position: relative; overflow: hidden; }
        .shine-btn::after { content:''; position:absolute; inset:0; background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.15) 50%, transparent 60%); transform: translateX(-100%); transition: transform 0.5s ease; }
        .shine-btn:hover::after { transform: translateX(100%); }
        .noise { background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E"); background-repeat: repeat; background-size: 128px; pointer-events: none; }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        @keyframes pulse-ring { 0% { opacity:0.6; transform:scale(1); } 100% { opacity:0; transform:scale(1.5); } }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes progress-fill { from { width: 0%; } to { width: 100%; } }
        .float { animation: float 6s ease-in-out infinite; }
      `}</style>

      {/* NAV */}
      <nav className={`fixed top-0 w-full z-40 transition-all duration-300 ${scrolled ? "py-3 shadow-2xl" : "py-5"}`} style={{ background: scrolled ? "rgba(10,15,30,0.95)" : "transparent", backdropFilter: scrolled ? "blur(20px)" : "none", borderBottom: scrolled ? "1px solid rgba(212,175,55,0.1)" : "none" }}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg,#D4AF37,#B8922A)" }}>
              <Scale size={18} className="text-slate-900" />
            </div>
            <div>
              <span className="text-white font-bold text-lg tracking-tight" style={{ fontFamily: "'Playfair Display',serif" }}>Hargrove & Associates</span>
              <span className="text-amber-500/60 text-xs ml-2 hidden sm:inline">Attorneys at Law</span>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-8">
            {["Practice Areas","Our Attorneys","Results","Contact"].map(l => (
              <a key={l} href={`#${l.toLowerCase().replace(/\s/g,"-")}`} className="text-slate-400 hover:text-white text-sm font-medium transition-colors">{l}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => openModal()} className={`hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold shine-btn ${goldBtn}`}>
              <Calendar size={14} /> Book Consultation
            </button>
            <button onClick={() => setMenuOpen(o => !o)} className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="lg:hidden border-t border-slate-800 mt-3 px-6 pt-4 pb-4 space-y-3" style={{ background: "rgba(10,15,30,0.98)" }}>
            {["Practice Areas","Our Attorneys","Results","Contact"].map(l => (
              <a key={l} href={`#${l.toLowerCase().replace(/\s/g,"-")}`} onClick={() => setMenuOpen(false)} className="block text-slate-300 py-2 text-sm border-b border-slate-800">{l}</a>
            ))}
            <button onClick={() => { openModal(); setMenuOpen(false); }} className={`w-full py-3 rounded-full text-sm font-bold mt-3 ${goldBtn}`}>Book Consultation</button>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section className="relative min-h-screen flex items-center overflow-hidden" id="hero">
        {/* BG layers */}
        <div className="absolute inset-0 noise" />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(212,175,55,0.07) 0%, transparent 70%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 60%, #0a0f1e 100%)" }} />
        {/* Decorative lines */}
        <div className="absolute inset-0 overflow-hidden opacity-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute border-r border-amber-500/20" style={{ left: `${(i+1)*16.66}%`, top: 0, bottom: 0 }} />
          ))}
        </div>
        {/* Floating orb */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full float" style={{ background: "radial-gradient(circle, rgba(212,175,55,0.06) 0%, transparent 70%)", filter: "blur(40px)" }} />
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-20 w-full">
          <div className="max-w-4xl">
            <div className="flex items-center gap-2 mb-6">
              <div className="h-px w-12 bg-amber-500" />
              <span className="text-amber-500 text-xs font-semibold uppercase tracking-[0.2em]">Est. 1996 · New York City</span>
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] mb-8" style={{ fontFamily: "'Playfair Display',serif" }}>
              Elite Legal Defense<br />
              <span className="italic">When It Matters</span>{" "}
              <span className="gold-text">Most.</span>
            </h1>
            <p className="text-slate-400 text-lg sm:text-xl max-w-2xl leading-relaxed mb-10">
              Three decades of uncompromising advocacy. From federal courtrooms to boardroom negotiations — we deliver outcomes that define careers and protect legacies.
            </p>
            {/* Proof points */}
            <div className="flex flex-wrap gap-6 mb-12">
              {[["98%","Case Success Rate"],["$4B+","Transactions Closed"],["28 Yrs","Combined Experience"],["3×","Super Lawyers Ranked"]].map(([v, l]) => (
                <div key={l} className="flex items-center gap-3">
                  <div>
                    <div className="text-2xl font-bold gold-text" style={{ fontFamily: "'Playfair Display',serif" }}>{v}</div>
                    <div className="text-slate-500 text-xs font-medium">{l}</div>
                  </div>
                  <div className="w-px h-10 bg-slate-800 last:hidden" />
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-4">
              <button onClick={() => openModal()} className={`shine-btn px-8 py-4 rounded-full text-sm font-bold flex items-center gap-2 ${goldBtn}`}>
                <Calendar size={16} /> Schedule Consultation
              </button>
              <a href="#practice-areas" className={`px-8 py-4 rounded-full text-sm font-bold flex items-center gap-2 border border-slate-600 text-slate-300 hover:border-amber-500/40 hover:text-amber-400 transition-all`}>
                Explore Practices <ChevronRight size={16} />
              </a>
            </div>
          </div>
          {/* Credentials strip */}
          <div className="absolute bottom-12 right-6 hidden xl:flex flex-col gap-3">
            {["AV Preeminent Rated","U.S. News Best Law Firms","Super Lawyers 2024","Bar Association Fellow"].map(b => (
              <div key={b} className="flex items-center gap-2 text-xs text-slate-500">
                <Award size={12} className="text-amber-500/60" />{b}
              </div>
            ))}
          </div>
        </div>
        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-slate-600 animate-bounce">
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <ChevronDown size={16} />
        </div>
      </section>

      {/* PRACTICE AREAS */}
      <section id="practice-areas" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-14">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-px w-8 bg-amber-500" />
              <span className="text-amber-500 text-xs font-semibold uppercase tracking-[0.2em]">What We Do</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4" style={{ fontFamily: "'Playfair Display',serif" }}>Areas of Practice</h2>
            <p className="text-slate-400 text-base leading-relaxed">Twelve practice groups. One shared standard of excellence. We deploy precision legal strategy across every arena that matters to you.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PRACTICES.map((p, i) => (
              <div key={p.id} className="card-hover group rounded-2xl p-6 cursor-pointer" style={{ background: "linear-gradient(145deg,#111827,#0f172a)", border: "1px solid rgba(255,255,255,0.06)" }}
                onClick={() => openModal({ practice: p.id })}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110" style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.2)" }}>
                  <p.icon size={22} className="text-amber-400" />
                </div>
                <h3 className="text-lg font-bold mb-2 text-white group-hover:text-amber-300 transition-colors" style={{ fontFamily: "'Playfair Display',serif" }}>{p.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-5">{p.desc}</p>
                <div className="flex items-center gap-1 text-amber-500 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  Book Consultation <ArrowRight size={12} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ATTORNEYS */}
      <section id="our-attorneys" className="py-24 px-6 relative">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 40% at 80% 50%, rgba(212,175,55,0.04) 0%, transparent 70%)" }} />
        <div className="relative max-w-7xl mx-auto">
          <div className="max-w-2xl mb-14">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-px w-8 bg-amber-500" />
              <span className="text-amber-500 text-xs font-semibold uppercase tracking-[0.2em]">Our Counsel</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4" style={{ fontFamily: "'Playfair Display',serif" }}>Meet the Partners</h2>
            <p className="text-slate-400 text-base leading-relaxed">Former prosecutors, federal clerks, and elite litigators — each a specialist in their discipline, unified by an insistence on excellence.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ATTORNEYS.map(a => (
              <div key={a.id} className="card-hover rounded-2xl overflow-hidden" style={{ background: "linear-gradient(145deg,#111827,#0f172a)", border: "1px solid rgba(255,255,255,0.06)" }}>
                {/* Avatar area */}
                <div className={`h-48 bg-gradient-to-br ${a.gradient} flex items-end justify-between p-5 relative overflow-hidden`}>
                  <div className="absolute inset-0 noise opacity-50" />
                  <div className="absolute top-4 right-4 text-xs text-amber-500/60 font-mono bg-slate-900/40 px-2 py-1 rounded">{a.years}</div>
                  <div className="relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-slate-900/60 border border-amber-500/30 flex items-center justify-center text-2xl font-bold text-amber-400" style={{ fontFamily: "'Playfair Display',serif" }}>{a.initials}</div>
                  </div>
                  <div className="relative z-10 text-right">
                    <div className="text-xs text-amber-400 font-semibold">{a.wins}</div>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-bold text-white" style={{ fontFamily: "'Playfair Display',serif" }}>{a.name}</h3>
                  <p className="text-amber-500 text-xs font-semibold mb-1">{a.title}</p>
                  <p className="text-slate-500 text-xs mb-4">{a.practice}</p>
                  <p className="text-slate-400 text-sm leading-relaxed mb-5">{a.bio}</p>
                  <div className="space-y-1.5 mb-5">
                    {[a.education, a.bar].map(d => (
                      <div key={d} className="flex items-center gap-2 text-xs text-slate-500"><CheckCircle size={11} className="text-amber-500/60" />{d}</div>
                    ))}
                  </div>
                  <button onClick={() => openModal({ attorney: a.id })} className={`w-full py-2.5 rounded-xl text-xs font-bold shine-btn ${goldBtn}`}>
                    Book with {a.name.split(" ")[0]}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS BANNER */}
      <section className="py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg,rgba(212,175,55,0.08) 0%,rgba(212,175,55,0.04) 50%,rgba(212,175,55,0.08) 100%)", borderTop: "1px solid rgba(212,175,55,0.1)", borderBottom: "1px solid rgba(212,175,55,0.1)" }} />
        <div className="relative max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[["1,200+","Clients Served"],["$4B+","Transaction Value"],["95%","Acquittal Rate"],["3×","Super Lawyers Named"]].map(([v,l]) => (
              <div key={l} className="text-center">
                <div className="text-4xl sm:text-5xl font-bold gold-text mb-2" style={{ fontFamily: "'Playfair Display',serif" }}>{v}</div>
                <div className="text-slate-500 text-sm font-medium">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="results" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-14">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-px w-8 bg-amber-500" />
              <span className="text-amber-500 text-xs font-semibold uppercase tracking-[0.2em]">Client Outcomes</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4" style={{ fontFamily: "'Playfair Display',serif" }}>Voices of Trust</h2>
          </div>
          {/* Slider */}
          <div className="relative">
            <div className="overflow-hidden rounded-2xl" style={{ background: "linear-gradient(145deg,#111827,#0f172a)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${activeTestimonial * 100}%)` }}>
                {TESTIMONIALS.map((t, i) => (
                  <div key={i} className="w-full flex-shrink-0 p-8 sm:p-12">
                    <Quote size={36} className="text-amber-500/30 mb-6" />
                    <p className="text-white text-xl sm:text-2xl leading-relaxed font-light mb-8" style={{ fontFamily: "'Playfair Display',serif", fontStyle: "italic" }}>"{t.text}"</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-semibold">{t.name}</p>
                        <p className="text-slate-500 text-sm">{t.role}</p>
                      </div>
                      <div className="flex gap-1">{[...Array(t.rating)].map((_, si) => <Star key={si} size={14} className="text-amber-400 fill-amber-400" />)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Dots */}
            <div className="flex justify-center gap-2 mt-5">
              {TESTIMONIALS.map((_, i) => (
                <button key={i} onClick={() => setActiveTestimonial(i)} className={`transition-all duration-300 rounded-full ${i === activeTestimonial ? "w-6 h-2 bg-amber-500" : "w-2 h-2 bg-slate-700 hover:bg-slate-500"}`} />
              ))}
            </div>
            <p className="text-slate-700 text-xs text-center mt-3">*Testimonials reflect individual experiences. Results may vary. Past performance does not guarantee future outcomes.</p>
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 noise" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,rgba(212,175,55,0.1) 0%,rgba(212,175,55,0.03) 50%,transparent 100%)", borderTop: "1px solid rgba(212,175,55,0.15)", borderBottom: "1px solid rgba(212,175,55,0.15)" }} />
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-6" style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.3)" }}>
            <Shield size={28} className="text-amber-400" />
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold mb-5" style={{ fontFamily: "'Playfair Display',serif" }}>
            Your Case Deserves<br /><span className="italic gold-text">Exceptional Counsel.</span>
          </h2>
          <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto leading-relaxed">Every day without the right legal protection is a risk you cannot afford. Book a confidential, no-obligation consultation today.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button onClick={() => openModal()} className={`shine-btn px-10 py-4 rounded-full font-bold flex items-center gap-2 ${goldBtn}`}>
              <Calendar size={16} /> Schedule Free Consultation
            </button>
            <a href="tel:+12125550100" className={`px-10 py-4 rounded-full font-bold flex items-center gap-2 border border-slate-600 text-slate-300 hover:border-amber-500/40 hover:text-amber-400 transition-all`}>
              <Phone size={16} /> (212) 555-0100
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact" className="py-16 px-6 border-t border-slate-800/60">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg,#D4AF37,#B8922A)" }}>
                  <Scale size={15} className="text-slate-900" />
                </div>
                <span className="text-white font-bold" style={{ fontFamily: "'Playfair Display',serif" }}>Hargrove & Associates</span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed mb-5 max-w-xs">Elite legal counsel for matters of consequence. Licensed in NY, CA, NJ, CT, and federal courts nationwide.</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-500 text-sm"><MapPin size={13} className="text-amber-500/50" />1221 Avenue of the Americas, New York, NY 10020</div>
                <div className="flex items-center gap-2 text-slate-500 text-sm"><Phone size={13} className="text-amber-500/50" />(212) 555-0100</div>
                <div className="flex items-center gap-2 text-slate-500 text-sm"><Mail size={13} className="text-amber-500/50" />counsel@hargrovelaw.com</div>
              </div>
            </div>
            <div>
              <p className="text-white font-semibold mb-4 text-sm">Practice Areas</p>
              {PRACTICES.slice(0,4).map(p => <p key={p.id} className="text-slate-500 text-sm py-1 hover:text-slate-300 cursor-pointer transition-colors">{p.title}</p>)}
            </div>
            <div>
              <p className="text-white font-semibold mb-4 text-sm">The Firm</p>
              {["Our Attorneys","Case Results","Publications","Careers","Contact"].map(l => <p key={l} className="text-slate-500 text-sm py-1 hover:text-slate-300 cursor-pointer transition-colors">{l}</p>)}
            </div>
          </div>
          <div className="border-t border-slate-800/60 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-slate-700 text-xs">© 2024 Hargrove & Associates LLP. All rights reserved. Attorney Advertising.</p>
            <div className="flex gap-5">
              {["Privacy Policy","Terms of Use","Disclaimer","Sitemap"].map(l => <a key={l} href="#" className="text-slate-700 hover:text-slate-500 text-xs transition-colors">{l}</a>)}
            </div>
          </div>
          <p className="text-slate-800 text-xs mt-3 max-w-3xl">ATTORNEY ADVERTISING. Prior results do not guarantee a similar outcome. The information on this website is for general informational purposes only and is not legal advice. Viewing this site does not create an attorney-client relationship.</p>
        </div>
      </footer>

      {/* FLOATING BOOK BTN (mobile) */}
      <div className="fixed bottom-6 right-6 z-30 sm:hidden">
        <button onClick={() => openModal()} className={`shine-btn px-5 py-3.5 rounded-full text-sm font-bold shadow-2xl flex items-center gap-2 ${goldBtn}`} style={{ boxShadow: "0 8px 32px rgba(212,175,55,0.4)" }}>
          <Calendar size={15} /> Book Now
        </button>
      </div>

      <BookingModal isOpen={modalOpen} onClose={() => setModalOpen(false)} prefill={modalPrefill} />
    </div>
  );
}
