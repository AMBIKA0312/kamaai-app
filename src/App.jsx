import { useState, useEffect, useRef, useCallback } from "react";

// ── COLOUR TOKENS ─────────────────────────────────────────────────────────
const C = {
  bg: "#F5F1EB", card: "#FFFFFF",
  saffron: "#C8500A", saffronLight: "#FDF0E6",
  green: "#1A5C2A", greenLight: "#EAF4EC",
  purple: "#5B21B6", purpleLight: "#EDE9FE",
  blue: "#1D4ED8", blueLight: "#EFF6FF",
  muted: "#8A8070", border: "#E4DDD3",
  charcoal: "#1C1917", red: "#B91C1C", redLight: "#FEE2E2",
  gold: "#D97706", goldLight: "#FFF8E7",
};

// ── HELPERS ───────────────────────────────────────────────────────────────
const fmt = (d) => d.toISOString().split("T")[0];
const TODAY = new Date();
const daysAgo = (n) => { const d = new Date(TODAY); d.setDate(d.getDate() - n); return fmt(d); };
const dayLabel = (ds) => new Date(ds + "T00:00:00").toLocaleDateString("hi-IN", { weekday: "short", day: "numeric", month: "short" });
const monthLabel = (ds) => new Date(ds + "T00:00:00").toLocaleDateString("hi-IN", { month: "long", year: "numeric" });
const sameMonth = (a, b) => a.slice(0, 7) === b.slice(0, 7);
const getDaysInMonth = (ds) => { const d = new Date(ds + "T00:00:00"); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };

// ── VOICE ─────────────────────────────────────────────────────────────────
function speak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "hi-IN"; u.rate = 0.88;
  window.speechSynthesis.speak(u);
}

function useVoiceInput() {
  const recRef = useRef(null);
  const [listening, setListening] = useState(false);
  const listen = useCallback((onResult) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { onResult("500"); return; }
    window.speechSynthesis?.cancel();
    const rec = new SR(); rec.lang = "hi-IN"; rec.interimResults = false;
    rec.onresult = (e) => onResult(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec; setListening(true); rec.start();
  }, []);
  const stop = () => { recRef.current?.stop(); setListening(false); };
  return { listen, stop, listening };
}

// ── SHARED STYLE ──────────────────────────────────────────────────────────
const ss = {
  card: { background: C.card, borderRadius: 14, padding: "16px", border: `1px solid ${C.border}`, marginBottom: 12 },
  label: { fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6, display: "block" },
  input: { background: C.bg, border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "11px 13px", fontSize: 14, color: C.charcoal, outline: "none", width: "100%", boxSizing: "border-box", fontFamily: "inherit" },
  primaryBtn: (col = C.saffron) => ({ background: col, color: "#fff", border: "none", borderRadius: 12, padding: "14px 0", width: "100%", fontSize: 15, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: "inherit" }),
  secondaryBtn: { background: C.card, color: C.charcoal, border: `1.5px solid ${C.border}`, borderRadius: 12, padding: "12px 0", width: "100%", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
};

function VoiceBtn({ listening, onPress, label = "Bolke batayein", activeLabel = "Sun raha hoon..." }) {
  return (
    <button onClick={onPress} style={{ background: listening ? C.redLight : C.saffronLight, border: `2px solid ${listening ? C.red : C.saffron}`, borderRadius: 10, padding: "11px 0", width: "100%", color: listening ? C.red : C.saffron, fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: "inherit" }}>
      {listening ? `🔴 ${activeLabel}` : `🎙️ ${label}`}
    </button>
  );
}

function SpeakerBtn({ text, light = false, small = false }) {
  const [on, setOn] = useState(false);
  const press = () => {
    if (on) { window.speechSynthesis?.cancel(); setOn(false); return; }
    setOn(true);
    const u = new SpeechSynthesisUtterance(text); u.lang = "hi-IN"; u.rate = 0.85;
    u.onend = () => setOn(false); u.onerror = () => setOn(false);
    window.speechSynthesis?.cancel(); window.speechSynthesis?.speak(u);
  };
  return (
    <button onClick={press} style={{ background: on ? C.greenLight : (light ? "rgba(255,255,255,0.18)" : C.bg), border: `1px solid ${on ? C.green : (light ? "rgba(255,255,255,0.3)" : C.border)}`, borderRadius: 20, padding: small ? "4px 10px" : "6px 12px", cursor: "pointer", fontSize: small ? 13 : 16, display: "flex", alignItems: "center", gap: 4 }}>
      {on ? "⏹️" : "🔊"}
      <span style={{ fontSize: 10, fontWeight: 600, color: on ? C.green : (light ? "rgba(255,255,255,0.8)" : C.muted) }}>{on ? "Rok do" : "Suno"}</span>
    </button>
  );
}

function Toast({ msg, type }) {
  return <div style={{ position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", background: type === "err" ? C.red : C.charcoal, color: "#fff", padding: "10px 20px", borderRadius: 20, fontSize: 13, fontWeight: 600, zIndex: 999, whiteSpace: "nowrap" }}>{msg}</div>;
}

// ══════════════════════════════════════════════════════════════════════════
// SEED DATA
// ══════════════════════════════════════════════════════════════════════════
const KHATA_SEED = [
  { id: 1, type: "daily", date: daysAgo(0), amount: 500, note: "Khet ka kaam" },
  { id: 2, type: "daily", date: daysAgo(1), amount: 600, note: "Niraai" },
  { id: 3, type: "daily", date: daysAgo(3), amount: 450, note: "" },
  { id: 4, type: "daily", date: daysAgo(5), amount: 550, note: "Fasal katai" },
  { id: 5, type: "monthly", fromDate: daysAgo(20), toDate: daysAgo(8), amount: 3500, note: "Sharma ji ke ghar" },
];

const ARTISAN_SEED = [
  { id: 1, name: "Uuni Shawl", price: 480, daysToMake: 7, delivery: "both", speedpostCost: 80, orders: [{ id: 101, buyer: "Meena - Jabalpur", advance: 240, status: "advance_paid", date: daysAgo(2) }] },
  { id: 2, name: "Mitti ka Ghada", price: 220, daysToMake: 3, delivery: "pickup", speedpostCost: 0, orders: [] },
  { id: 3, name: "Baandhni Dupatta", price: 650, daysToMake: 10, delivery: "both", speedpostCost: 100, orders: [] },
];

// ── JOB LISTINGS (mock – in real app fetched from backend/API) ────────────
const ALL_JOBS = [
  { id: 1, title: "Khet mein kaam", employer: "Ramkishan Yadav", location: "Sehore, MP", distanceKm: 3, payPerDay: 550, payType: "daily", duration: "15 din", skills: ["khet", "fasal", "kheti", "farm", "agriculture", "niraai"], description: "Gehu ki fasal ki katai aur bundling. Subah 7 baje se sham 5 baje tak. Khana dene wale hain.", contact: "9876501234" },
  { id: 2, title: "Rajmistri ka kaam", employer: "Suresh Construction", location: "Bhopal, MP", distanceKm: 22, payPerDay: 750, payType: "daily", duration: "2 mahine", skills: ["rajmistri", "construction", "cement", "brick", "nirmaan", "building"], description: "Naya ghar banana hai. Anubhavi rajmistri chahiye. Rehne ki jagah milegi.", contact: "9765432100" },
  { id: 3, title: "Ghar mein saaf safai", employer: "Priya Sharma", location: "Vidisha, MP", distanceKm: 8, payPerMonth: 4000, payType: "monthly", duration: "Regular", skills: ["safai", "ghar", "cleaning", "cook", "khaana", "grihasti", "household"], description: "Subah 8 se 11 baje tak. Pooja, bartan, aur jhaadu pocha. Sunday chhutti.", contact: "9812345678" },
  { id: 4, title: "Truck loading unloading", employer: "Sharma Transport", location: "Obaidullaganj, MP", distanceKm: 14, payPerDay: 600, payType: "daily", duration: "Rozana", skills: ["loading", "unloading", "truck", "maal", "labor", "mazdoori", "bojh"], description: "Sabjiyon aur anaaj ki loading unloading. Raat ko bhi kaam ho sakta hai.", contact: "9654321087" },
  { id: 5, title: "Bagicha mein maali ka kaam", employer: "Hotel Green Palace", location: "Bhopal, MP", distanceKm: 25, payPerMonth: 6000, payType: "monthly", duration: "Permanent", skills: ["maali", "garden", "phool", "paudha", "plant", "tree", "nursery"], description: "Hotel ke bagicha ki dekhbhal. Paudhe lagana, paani dena, kaatna. Uniform milegi.", contact: "9745678901" },
  { id: 6, title: "Chaawal ki mill mein kaam", employer: "Laxmi Rice Mill", location: "Sehore, MP", distanceKm: 5, payPerDay: 480, payType: "daily", duration: "Fasal ke sezon mein", skills: ["mill", "chaawal", "rice", "anaaj", "grain", "mazdoori"], description: "Chaawal ki safai aur packing. Sezon ke hisaab se kaam milta hai.", contact: "9632587410" },
  { id: 7, title: "Kapda silai — darzi", employer: "Meena Fashion House", location: "Vidisha, MP", distanceKm: 9, payPerMonth: 7000, payType: "monthly", duration: "Permanent", skills: ["silai", "darzi", "kapda", "sewing", "stitch", "tailor", "machine"], description: "Ladies suits aur blouse ki silai. Machine chalana aana chahiye. Overtime bhi milta hai.", contact: "9512346780" },
  { id: 8, title: "Eid ke liye bakri charana", employer: "Mohammed Khan", location: "Raisen, MP", distanceKm: 18, payPerDay: 350, payType: "daily", duration: "3 mahine", skills: ["bakri", "charana", "gaay", "bhains", "pashu", "animal", "goat", "cow"], description: "Subah se sham tak 30-40 bakriyon ko charana. Khaana ghar se khud laana hoga.", contact: "9387654210" },
  { id: 9, title: "Sabzi mandi mein kaam", employer: "Azad Sabzi Mandi", location: "Bhopal, MP", distanceKm: 20, payPerDay: 500, payType: "daily", duration: "Rozana subah", skills: ["sabzi", "mandi", "vegetable", "market", "bechna", "sell", "dhona"], description: "Subah 4 baje se 10 baje tak. Sabziyan arrange karna, dhona aur toh karna.", contact: "9274561830" },
  { id: 10, title: "School mein safai wala", employer: "Saraswati Public School", location: "Sehore, MP", distanceKm: 4, payPerMonth: 5500, payType: "monthly", duration: "Permanent", skills: ["safai", "school", "cleaning", "jhaadu", "bartan", "jhadu", "pocha"], description: "School ki safai subah 6 baje se 9 baje tak. Sunday aur chhutti wale din kaam nahi. PF aur ESI milega.", contact: "9163452780" },
];

// ── SCORING: income-distance tradeoff ─────────────────────────────────────
function scoreJob(job, skillTokens) {
  // Skill match score (0-40)
  const matchCount = skillTokens.filter(t => job.skills.some(s => s.includes(t) || t.includes(s))).length;
  const skillScore = Math.min(40, matchCount * 13);

  // Normalise daily pay (0-35)
  const dailyPay = job.payType === "daily" ? job.payPerDay : Math.round(job.payPerMonth / 26);
  const payScore = Math.min(35, ((dailyPay - 300) / 500) * 35);

  // Distance penalty (0-25) — closer is better
  const distScore = Math.max(0, 25 - job.distanceKm * 0.9);

  return { total: Math.round(skillScore + payScore + distScore), skillScore, payScore, distScore, dailyPay };
}

// ══════════════════════════════════════════════════════════════════════════
// MODULE: KAAM KHATA
// ══════════════════════════════════════════════════════════════════════════

function KaamKhata() {
  const [entries, setEntries] = useState(() => { try { const d = localStorage.getItem("kk_e"); return d ? JSON.parse(d) : KHATA_SEED; } catch { return KHATA_SEED; } });
  const [screen, setScreen] = useState("home");
  const [entryType, setEntryType] = useState("daily");
  const [amount, setAmount] = useState(""); const [note, setNote] = useState("");
  const [addDate, setAddDate] = useState(fmt(TODAY));
  const [fromDate, setFromDate] = useState(fmt(TODAY)); const [toDate, setToDate] = useState(fmt(TODAY));
  const [selected, setSelected] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [toast, setToast] = useState(null);
  const [showPdf, setShowPdf] = useState(false);
  const [workerName, setWorkerName] = useState("");
  const [thumbData, setThumbData] = useState(null);
  const [generating, setGenerating] = useState(false);
  const thumbRef = useRef(null);
  const drawing = useRef(false);
  const { listen, stop, listening } = useVoiceInput();

  useEffect(() => { try { localStorage.setItem("kk_e", JSON.stringify(entries)); } catch {} }, [entries]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 2500); return () => clearTimeout(t); } }, [toast]);

  const todayStr = fmt(TODAY);
  const thisMonthDaily = entries.filter(e => e.type === "daily" && sameMonth(e.date, todayStr));
  const thisMonthAll = entries.filter(e => sameMonth(e.type === "daily" ? e.date : e.fromDate, todayStr));
  const total = thisMonthAll.reduce((s, e) => s + e.amount, 0);
  const daysWorked = thisMonthDaily.length;
  const todayEntry = entries.find(e => e.type === "daily" && e.date === todayStr);
  const avg = daysWorked ? Math.round(thisMonthDaily.reduce((s, e) => s + e.amount, 0) / daysWorked) : 0;
  const daysInMonth = getDaysInMonth(todayStr);
  const firstDay = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1).getDay();
  const workedSet = new Set(thisMonthDaily.map(e => e.date));

  const saveEntry = () => {
    const amt = parseInt(amount);
    if (!amt || amt <= 0) { speak("Sahi rakam batayein."); setToast({ msg: "Rakam sahi nahi", type: "err" }); return; }
    if (entryType === "daily") {
      const ex = entries.find(e => e.type === "daily" && e.date === addDate);
      if (ex) setEntries(p => p.map(e => e.id === ex.id ? { ...e, amount: amt, note } : e));
      else setEntries(p => [{ id: Date.now(), type: "daily", date: addDate, amount: amt, note }, ...p]);
    } else {
      if (fromDate > toDate) { setToast({ msg: "Taareekh sahi karein", type: "err" }); return; }
      setEntries(p => [{ id: Date.now(), type: "monthly", fromDate, toDate, amount: amt, note }, ...p]);
    }
    speak(`${amt} rupaye darj ho gaye.`);
    setToast({ msg: "Darj ho gaya ✓", type: "ok" });
    setAmount(""); setNote(""); setAddDate(fmt(TODAY)); setScreen("home");
  };

  const sorted = [...entries].sort((a, b) => (b.type === "daily" ? b.date : b.fromDate).localeCompare(a.type === "daily" ? a.date : a.fromDate));
  const grouped = sorted.reduce((acc, e) => { const k = (e.type === "daily" ? e.date : e.fromDate).slice(0, 7); if (!acc[k]) acc[k] = []; acc[k].push(e); return acc; }, {});
  const homeSpeech = `Namaste. Aaj ${todayEntry ? todayEntry.amount + " rupaye" : "kuch nahi"} kamaye. Is mahine kul ${total} rupaye. ${daysWorked} din kaam kiya.`;
  const historySpeech = Object.entries(grouped).map(([m, mes]) => `${monthLabel(m + "-01")} mein kul ${mes.reduce((s, e) => s + e.amount, 0)} rupaye.`).join(" ");

  // thumb canvas helpers
  const getPos = (e, c) => { const r = c.getBoundingClientRect(); const t = e.touches?.[0] || e; return { x: (t.clientX - r.left) * (c.width / r.width), y: (t.clientY - r.top) * (c.height / r.height) }; };
  const canvasStart = (e) => { e.preventDefault(); drawing.current = true; const c = thumbRef.current; const ctx = c.getContext("2d"); const p = getPos(e, c); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
  const canvasMove = (e) => { e.preventDefault(); if (!drawing.current) return; const c = thumbRef.current; const ctx = c.getContext("2d"); const p = getPos(e, c); ctx.lineTo(p.x, p.y); ctx.strokeStyle = "#1C1917"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.stroke(); };
  const canvasEnd = () => { drawing.current = false; setThumbData(thumbRef.current?.toDataURL()); };

  const generatePDF = async () => {
    setGenerating(true);
    if (!window.jspdf) {
      await new Promise((res, rej) => { const sc = document.createElement("script"); sc.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const W = 210, ml = 18, cw = W - 36; let y = 18;
    doc.setFillColor(26, 92, 42); doc.rect(0, 0, W, 28, "F");
    doc.setTextColor(255,255,255); doc.setFontSize(18); doc.setFont("helvetica","bold"); doc.text("KAAM KHATA", ml, 13);
    doc.setFontSize(9); doc.setFont("helvetica","normal"); doc.text("Kamai ka Byora — Swayam Ghoshna", ml, 20);
    doc.text(new Date().toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"}), W-18, 20, {align:"right"});
    y = 36;
    if (workerName) { doc.setTextColor(28,25,23); doc.setFontSize(11); doc.setFont("helvetica","bold"); doc.text("Naam:", ml, y); doc.setFont("helvetica","normal"); doc.text(workerName, ml+18, y); y+=8; }
    Object.entries(grouped).forEach(([month, mes]) => {
      if (y > 250) { doc.addPage(); y = 18; }
      const tot = mes.reduce((s,e)=>s+e.amount,0);
      const dailyMes = mes.filter(e=>e.type==="daily");
      const avg2 = dailyMes.length ? Math.round(dailyMes.reduce((s,e)=>s+e.amount,0)/dailyMes.length) : 0;
      doc.setFillColor(234,244,236); doc.roundedRect(ml, y, cw, 8, 2, 2, "F");
      doc.setTextColor(26,92,42); doc.setFontSize(9); doc.setFont("helvetica","bold"); doc.text(new Date(month+"-01T00:00:00").toLocaleDateString("en-IN",{month:"long",year:"numeric"}), ml+3, y+5.5);
      doc.text(`Total: Rs.${tot.toLocaleString("en-IN")}`, W-18, y+5.5, {align:"right"});
      y += 11;
      if (avg2) { doc.setTextColor(100,100,100); doc.setFontSize(7.5); doc.setFont("helvetica","normal"); doc.text(`Daily work: ${dailyMes.length} din  |  Avg: Rs.${avg2}/din`, ml, y); y+=5; }
      mes.forEach(e => {
        if (y > 268) { doc.addPage(); y = 18; }
        doc.setDrawColor(228,221,211); doc.line(ml, y, ml+cw, y); y+=3.5;
        if (e.type === "daily") {
          doc.setTextColor(28,25,23); doc.setFontSize(8.5); doc.setFont("helvetica","normal"); doc.text(new Date(e.date+"T00:00:00").toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"}), ml+2, y);
          if (e.note) { doc.setTextColor(130,128,112); doc.setFontSize(7); doc.text(e.note, ml+2, y+4); }
          doc.setTextColor(26,92,42); doc.setFontSize(9); doc.setFont("helvetica","bold"); doc.text(`Rs.${e.amount.toLocaleString("en-IN")}`, W-18, y, {align:"right"});
          y += e.note ? 9 : 6.5;
        } else {
          doc.setTextColor(91,33,182); doc.setFontSize(8.5); doc.setFont("helvetica","bold"); doc.text("Mahavari / Fixed", ml+2, y);
          doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(100,100,100);
          doc.text(`${new Date(e.fromDate+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"})} to ${new Date(e.toDate+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}`, ml+2, y+4);
          if (e.note) doc.text(e.note, ml+2, y+8);
          doc.setTextColor(91,33,182); doc.setFontSize(9); doc.setFont("helvetica","bold"); doc.text(`Rs.${e.amount.toLocaleString("en-IN")}`, W-18, y, {align:"right"});
          y += e.note ? 13 : 10;
        }
      });
      y += 5;
    });
    const grand = entries.reduce((s,e)=>s+e.amount,0);
    if (y > 230) { doc.addPage(); y = 18; }
    doc.setFillColor(26,92,42); doc.roundedRect(ml, y, cw, 11, 2, 2, "F");
    doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(10); doc.text("Kul Kamai", ml+4, y+7.5); doc.text(`Rs.${grand.toLocaleString("en-IN")}`, W-18, y+7.5, {align:"right"});
    y += 18;
    if (y > 215) { doc.addPage(); y = 18; }
    doc.setDrawColor(200,80,10); doc.setLineWidth(0.5); doc.roundedRect(ml, y, cw, 30, 3, 3);
    doc.setTextColor(200,80,10); doc.setFont("helvetica","bold"); doc.setFontSize(8.5); doc.text("SWAYAM GHOSHNA / SELF-DECLARATION", ml+4, y+6.5);
    doc.setTextColor(28,25,23); doc.setFont("helvetica","normal"); doc.setFontSize(7.5);
    const decl = `Main, ${workerName||"................"}, khud yeh keh raha/rahi hoon ki upar di gayi kamai ki jaankari sach aur sahi hai. Yeh kisi bhi sarkari ya private sanstha dwara pramaanit nahi hai. Yeh meri apni swayam ghoshna hai.`;
    doc.text(doc.splitTextToSize(decl, cw-8), ml+4, y+12);
    y += 36;
    if (y > 200) { doc.addPage(); y = 18; }
    doc.setFontSize(8.5); doc.setFont("helvetica","bold"); doc.setTextColor(28,25,23); doc.text("Angutha Nishan:", ml, y); y+=4;
    if (thumbData) { try { doc.addImage(thumbData, "PNG", ml, y, 48, 20); } catch {} y+=24; } else { doc.setDrawColor(200,200,200); doc.roundedRect(ml, y, 48, 20, 2, 2); y+=24; }
    doc.setFontSize(8); doc.setTextColor(100,100,100); doc.setFont("helvetica","normal");
    doc.text("Hastaakshar: __________________________", ml, y); y+=6;
    doc.text(`Taareekh: ${new Date().toLocaleDateString("en-IN")}`, ml, y);
    const pg = doc.internal.getNumberOfPages();
    for (let i=1;i<=pg;i++) { doc.setPage(i); doc.setFontSize(6.5); doc.setTextColor(180,180,180); doc.text("Kaam Khata app — Swayam ghoshna, kisi ne verify nahi kiya.", W/2, 291, {align:"center"}); doc.text(`${i}/${pg}`, W-18, 291, {align:"right"}); }
    doc.save("Kaam-Khata-Kamai-Byora.pdf");
    setGenerating(false); setShowPdf(false);
  };

  const titles = { home:"Kaam Khata", add:"Naya Kaam Darj", history:"Pehle ka Hisaab", day:"Din ki Kamai" };

  return (
    <div>
      <div style={{ background: C.green, padding: "16px 20px 12px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div><div style={{ color:"#fff", fontSize:19, fontWeight:800 }}>{titles[screen]}</div><div style={{ color:"rgba(255,255,255,0.5)", fontSize:10, marginTop:1 }}>काम खाता • Aapka hisaab</div></div>
        {screen==="day" && <button style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:8, color:"#fff", padding:"5px 12px", fontSize:12, cursor:"pointer" }} onClick={()=>setScreen("history")}>{"<"} Wapas</button>}
      </div>

      {screen==="home" && (
        <div style={{ padding:"14px 14px 90px" }}>
          <div style={{ background:C.green, borderRadius:14, padding:"18px", marginBottom:12, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", right:14, top:12 }}><SpeakerBtn text={homeSpeech} light /></div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.55)", textTransform:"uppercase", letterSpacing:1, marginBottom:4 }}>Aaj ki kamai</div>
            <div style={{ fontSize:44, fontWeight:900, color:"#fff", lineHeight:1, letterSpacing:-2 }}>{todayEntry ? `₹${todayEntry.amount.toLocaleString("en-IN")}` : "—"}</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.5)", marginTop:5 }}>{dayLabel(todayStr)}</div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:12 }}>
            {[{val:`₹${(total/1000).toFixed(1)}k`,lbl:"Is mahine",col:C.green},{val:daysWorked,lbl:"Din kaam kiya",col:C.saffron},{val:avg?`₹${avg}`:"—",lbl:"Roz ka औसत",col:C.muted}].map(({val,lbl,col})=>(
              <div key={lbl} style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:"12px 8px", textAlign:"center" }}>
                <div style={{ fontSize:19, fontWeight:900, color:col }}>{val}</div>
                <div style={{ fontSize:9.5, color:C.muted, marginTop:2, lineHeight:1.3 }}>{lbl}</div>
              </div>
            ))}
          </div>
          <div style={ss.card}>
            <div style={{ fontSize:11, fontWeight:700, color:C.charcoal, marginBottom:8 }}>{monthLabel(todayStr)}</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3 }}>
              {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d=><div key={d} style={{ textAlign:"center", fontSize:8.5, color:C.muted, fontWeight:600, paddingBottom:3 }}>{d}</div>)}
              {Array.from({length:firstDay}).map((_,i)=><div key={"x"+i}/>)}
              {Array.from({length:daysInMonth},(_,i)=>{const day=i+1; const ds=`${todayStr.slice(0,7)}-${String(day).padStart(2,"0")}`; const worked=workedSet.has(ds); const future=ds>todayStr; return <div key={day} style={{ aspectRatio:"1", borderRadius:5, background:worked?C.green:future?"transparent":C.bg, border:`1px solid ${worked?C.green:C.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, color:worked?"#fff":C.muted, opacity:future?0.25:1 }}>{day}</div>;})}
            </div>
          </div>
          <button style={ss.primaryBtn(C.charcoal)} onClick={()=>setShowPdf(true)}>📄 Kamai ka Kagaz Download Karein</button>
        </div>
      )}

      {screen==="add" && (
        <div style={{ padding:"20px 14px 90px" }}>
          <div style={ss.card}>
            <label style={ss.label}>Kamai ka prakar</label>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
              {[{val:"daily",icon:"☀️",label:"Roz ki kamai"},{val:"monthly",icon:"📅",label:"Mahavari / Fixed"}].map(({val,icon,label})=>(
                <button key={val} onClick={()=>{setEntryType(val);speak(label);}} style={{ background:entryType===val?C.greenLight:C.bg, border:`2px solid ${entryType===val?C.green:C.border}`, borderRadius:10, padding:"12px 10px", cursor:"pointer", textAlign:"left", fontFamily:"inherit" }}>
                  <div style={{ fontSize:20, marginBottom:3 }}>{icon}</div>
                  <div style={{ fontSize:13, fontWeight:700, color:entryType===val?C.green:C.charcoal }}>{label}</div>
                </button>
              ))}
            </div>
          </div>
          <div style={ss.card}>
            <label style={ss.label}>Kamai (₹)</label>
            <div style={{ background:C.bg, border:`1.5px solid ${C.border}`, borderRadius:10, padding:"10px 13px", display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
              <span style={{ fontSize:20, fontWeight:800, color:C.muted }}>₹</span>
              <input style={{ flex:1, border:"none", background:"transparent", fontSize:30, fontWeight:900, color:C.charcoal, outline:"none", fontFamily:"inherit" }} type="number" inputMode="numeric" placeholder="0" value={amount} onChange={e=>setAmount(e.target.value)} />
            </div>
            <VoiceBtn listening={listening} onPress={()=>{ if(listening){stop();return;} speak("Kitne rupaye?"); listen(t=>{const n=t.match(/\d+/);if(n){setAmount(n[0]);speak(`${n[0]} rupaye.`);}});}} label="Rakam bolke batayein" activeLabel="Sun raha hoon..." />
          </div>
          {entryType==="daily" ? (
            <div style={ss.card}><label style={ss.label}>Din</label><input type="date" style={{...ss.input,fontSize:14}} value={addDate} max={fmt(TODAY)} onChange={e=>setAddDate(e.target.value)}/></div>
          ) : (
            <div style={ss.card}>
              <label style={ss.label}>Kaam ki taareekh (Shuru to Khatam)</label>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                <div><div style={{ fontSize:9.5, color:C.muted, marginBottom:3, fontWeight:600 }}>SHURU</div><input type="date" style={{...ss.input,fontSize:13}} value={fromDate} max={fmt(TODAY)} onChange={e=>setFromDate(e.target.value)}/></div>
                <div><div style={{ fontSize:9.5, color:C.muted, marginBottom:3, fontWeight:600 }}>KHATAM</div><input type="date" style={{...ss.input,fontSize:13}} value={toDate} max={fmt(TODAY)} min={fromDate} onChange={e=>setToDate(e.target.value)}/></div>
              </div>
              <div style={{ fontSize:10.5, color:C.muted, marginTop:7 }}>Koi bhi date range chalega — 15 May se 14 June bhi</div>
            </div>
          )}
          <div style={ss.card}>
            <label style={ss.label}>Kahan ka kaam? (optional)</label>
            <input style={ss.input} placeholder="Sharma ji ke ghar, khet..." value={note} onChange={e=>setNote(e.target.value)}/>
            <div style={{height:8}}/>
            <VoiceBtn listening={listening} onPress={()=>{if(listening){stop();return;} speak("Kahan ka kaam?"); listen(t=>{setNote(t);speak(`${t}.`);});}} label="Jagah bolke batayein" activeLabel="Sun raha hoon..."/>
          </div>
          <button style={ss.primaryBtn()} onClick={saveEntry}>✓ Darj Karein</button>
          <div style={{height:10}}/><button style={ss.secondaryBtn} onClick={()=>setScreen("home")}>{"<"} Wapas</button>
        </div>
      )}

      {screen==="history" && (
        <div style={{ padding:"14px 14px 90px" }}>
          <div style={{...ss.card, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 14px"}}>
            <div><div style={{fontSize:13,fontWeight:700}}>Poora itihaas sunein</div><div style={{fontSize:10.5,color:C.muted}}>Sab mahine ek saath</div></div>
            <SpeakerBtn text={historySpeech||"Koi kamai nahi."} />
          </div>
          {Object.entries(grouped).map(([month,mes])=>{
            const tot=mes.reduce((s,e)=>s+e.amount,0);
            const dm=mes.filter(e=>e.type==="daily"); const dw2=dm.length; const av2=dw2?Math.round(dm.reduce((s,e)=>s+e.amount,0)/dw2):0;
            const msp=`${monthLabel(month+"-01")}. Kul ${tot} rupaye. ${dw2} din roz ka kaam.${av2?" Roz ka औसत "+av2+" rupaye.":""}`;
            return (
              <div key={month} style={{marginBottom:18}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                  <div style={{fontSize:10.5,fontWeight:700,color:C.saffron,textTransform:"uppercase",letterSpacing:1.3}}>{monthLabel(month+"-01")}</div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{fontSize:13.5,fontWeight:800,color:C.green}}>₹{tot.toLocaleString("en-IN")}</div>
                    <SpeakerBtn text={msp} small />
                  </div>
                </div>
                <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:7}}>
                  {dw2>0&&<span style={{background:C.greenLight,color:C.green,fontSize:10,fontWeight:600,padding:"2px 9px",borderRadius:20}}>{dw2} din</span>}
                  {av2>0&&<span style={{background:C.saffronLight,color:C.saffron,fontSize:10,fontWeight:600,padding:"2px 9px",borderRadius:20}}>औसत ₹{av2}</span>}
                  {mes.filter(e=>e.type==="monthly").length>0&&<span style={{background:C.purpleLight,color:C.purple,fontSize:10,fontWeight:600,padding:"2px 9px",borderRadius:20}}>{mes.filter(e=>e.type==="monthly").length} mahavari</span>}
                </div>
                <div style={ss.card}>
                  {mes.map((e,i)=>(
                    <div key={e.id} onClick={()=>{setSelected(e);setScreen("day");}} style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",paddingBottom:i<mes.length-1?12:0,marginBottom:i<mes.length-1?12:0,borderBottom:i<mes.length-1?`1px solid ${C.border}`:"none",cursor:"pointer"}}>
                      <div style={{flex:1}}>
                        {e.type==="daily"?<><div style={{fontSize:13,fontWeight:600,color:C.charcoal}}>{dayLabel(e.date)}</div>{e.note&&<div style={{fontSize:10.5,color:C.muted,marginTop:1}}>{e.note}</div>}</>
                        :<><span style={{background:C.purpleLight,color:C.purple,fontSize:9,fontWeight:700,padding:"2px 7px",borderRadius:10}}>MAHAVARI</span><div style={{fontSize:11.5,color:C.charcoal,marginTop:3}}>{dayLabel(e.fromDate)} to {dayLabel(e.toDate)}</div>{e.note&&<div style={{fontSize:10.5,color:C.muted,marginTop:1}}>{e.note}</div>}</>}
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:6,marginLeft:8}}>
                        <div style={{fontSize:17,fontWeight:800,color:e.type==="monthly"?C.purple:C.green}}>₹{e.amount.toLocaleString("en-IN")}</div>
                        <span style={{color:C.border}}>{"›"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {screen==="day" && selected && (
        <div style={{padding:"20px 14px 90px"}}>
          <div style={{background:selected.type==="monthly"?C.purple:C.green,borderRadius:14,padding:"20px",marginBottom:14,position:"relative"}}>
            <div style={{position:"absolute",right:14,top:14}}><SpeakerBtn text={selected.type==="daily"?`${dayLabel(selected.date)} ko ${selected.amount} rupaye kamaye.`:`${selected.amount} rupaye mile.`} light /></div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.55)",marginBottom:5}}>{selected.type==="daily"?dayLabel(selected.date):`${dayLabel(selected.fromDate)} → ${dayLabel(selected.toDate)}`}</div>
            <div style={{fontSize:44,fontWeight:900,color:"#fff",letterSpacing:-2}}>₹{selected.amount.toLocaleString("en-IN")}</div>
            {selected.note&&<div style={{fontSize:12,color:"rgba(255,255,255,0.5)",marginTop:7}}>{selected.note}</div>}
          </div>
          <button style={ss.primaryBtn(C.saffron)} onClick={()=>{setAmount(String(selected.amount));setNote(selected.note||"");if(selected.type==="daily"){setEntryType("daily");setAddDate(selected.date);}else{setEntryType("monthly");setFromDate(selected.fromDate);setToDate(selected.toDate);}setScreen("add");}}>✏️ Badlein</button>
          <div style={{height:10}}/>
          {confirmDel===selected.id?<div style={{...ss.card,background:C.redLight,border:`1px solid ${C.red}`}}><div style={{fontSize:13,fontWeight:600,color:C.red,textAlign:"center",marginBottom:10}}>Pakka hatana hai?</div><div style={{display:"flex",gap:8}}><button style={{...ss.secondaryBtn,flex:1}} onClick={()=>setConfirmDel(null)}>Nahi</button><button style={{...ss.primaryBtn(C.red),flex:1}} onClick={()=>{setEntries(p=>p.filter(e=>e.id!==selected.id));setConfirmDel(null);setScreen("history");}}>Haan</button></div></div>
          :<button style={{...ss.secondaryBtn,color:C.red,borderColor:C.red}} onClick={()=>setConfirmDel(selected.id)}>🗑️ Hatao</button>}
        </div>
      )}

      {/* PDF modal */}
      {showPdf && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:200,display:"flex",alignItems:"flex-end"}}>
          <div style={{background:C.card,borderRadius:"18px 18px 0 0",padding:"24px 18px 36px",width:"100%",maxWidth:420,margin:"0 auto",maxHeight:"90vh",overflowY:"auto"}}>
            <div style={{fontSize:17,fontWeight:800,marginBottom:3}}>📄 Kamai ka Kagaz</div>
            <div style={{fontSize:12,color:C.muted,marginBottom:16}}>PDF mein poora hisaab — khud ki taraf se</div>
            <label style={ss.label}>Aapka naam (optional)</label>
            <input style={{...ss.input,marginBottom:10}} placeholder="Savita Devi" value={workerName} onChange={e=>setWorkerName(e.target.value)}/>
            <VoiceBtn listening={listening} onPress={()=>{if(listening){stop();return;}speak("Apna naam bolein.");listen(t=>{setWorkerName(t);speak(`${t}.`);});}} label="Naam bolke batayein" activeLabel="Naam sun raha hoon..."/>
            <div style={{height:14}}/>
            <label style={ss.label}>Angutha Nishan — ungli se banayein</label>
            <canvas ref={thumbRef} width={320} height={110} style={{border:`2px dashed ${C.border}`,borderRadius:10,touchAction:"none",background:"#FFFDF9",display:"block",width:"100%",cursor:"crosshair"}}
              onMouseDown={canvasStart} onMouseMove={canvasMove} onMouseUp={canvasEnd} onMouseLeave={canvasEnd}
              onTouchStart={canvasStart} onTouchMove={canvasMove} onTouchEnd={canvasEnd}/>
            <button onClick={()=>{thumbRef.current?.getContext("2d").clearRect(0,0,320,110);setThumbData(null);}} style={{background:"none",border:"none",color:C.muted,fontSize:11.5,marginTop:5,cursor:"pointer"}}>✕ Mitao</button>
            <div style={{...ss.card,background:C.goldLight,border:`1px solid #FCD34D`,marginTop:12}}>
              <div style={{fontSize:11,color:C.gold,lineHeight:1.7}}>⚠️ Yeh aapki khud ki baat hai. Kisi sarkari ya private sanstha ne verify nahi kiya.</div>
            </div>
            <button style={ss.primaryBtn(C.green)} onClick={generatePDF}>{generating?"⏳ Ban raha hai...":"⬇️ PDF Download Karein"}</button>
            <div style={{height:10}}/><button style={ss.secondaryBtn} onClick={()=>setShowPdf(false)}>{"<"} Wapas</button>
          </div>
        </div>
      )}

      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:420,background:C.card,borderTop:`1px solid ${C.border}`,display:"flex",padding:"9px 0 13px",zIndex:50}}>
        {[{id:"home",icon:"🏠",label:"Ghar"},{id:"add",icon:"➕",label:"Darj"},{id:"history",icon:"📋",label:"Itihaas"}].map(({id,icon,label})=>(
          <button key={id} onClick={()=>setScreen(id)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2,cursor:"pointer",border:"none",background:"transparent"}}>
            <span style={{fontSize:21}}>{icon}</span><span style={{fontSize:9.5,fontWeight:600,color:screen===id?C.green:C.muted}}>{label}</span>
          </button>
        ))}
      </div>
      {toast && <Toast msg={toast.msg} type={toast.type}/>}
    </div>
  );
}


// ══════════════════════════════════════════════════════════════════════════
// MODULE: KAAM DHUNDHO (JOB SEARCH)
// ══════════════════════════════════════════════════════════════════════════
function KaamDhundho() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [searched, setSearched] = useState(false);
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState(null);
  const { listen, stop, listening } = useVoiceInput();

  useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(null),2500);return()=>clearTimeout(t);}},[toast]);

  const doSearch = (q) => {
    if (!q.trim()) { speak("Kya kaam chahiye, bolein."); return; }
    const tokens = q.toLowerCase().split(/\s+/).filter(t=>t.length>1);
    const scored = ALL_JOBS.map(job => ({ ...job, ...scoreJob(job, tokens) })).sort((a,b)=>b.total-a.total);
    setResults(scored); setSearched(true);
    speak(`${scored.length} kaam mile. Pehla: ${scored[0].title}, ${scored[0].distanceKm} kilometre door, roz ${scored[0].dailyPay} rupaye.`);
  };

  const matchBadge = (score) => {
    if (score >= 30) return { label: "Bahut accha match", col: C.green, bg: C.greenLight };
    if (score >= 15) return { label: "Theek hai", col: C.gold, bg: C.goldLight };
    return { label: "Thoda alag", col: C.muted, bg: C.bg };
  };

  const jobSpeech = (j) => `${j.title}. ${j.employer} dwara. ${j.location} mein. ${j.distanceKm} kilometre door. Roz ${j.dailyPay} rupaye milenge. ${j.description}. Sampark: ${j.contact}.`;

  if (selected) {
    const badge = matchBadge(selected.skillScore);
    return (
      <div>
        <div style={{background:C.blue,padding:"16px 20px 12px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div><div style={{color:"#fff",fontSize:19,fontWeight:800}}>Kaam ki Jankari</div><div style={{color:"rgba(255,255,255,0.5)",fontSize:10,marginTop:1}}>Poori detail</div></div>
          <button style={{background:"rgba(255,255,255,0.15)",border:"none",borderRadius:8,color:"#fff",padding:"5px 12px",fontSize:12,cursor:"pointer"}} onClick={()=>setSelected(null)}>{"<"} Wapas</button>
        </div>
        <div style={{padding:"14px 14px 30px"}}>
          <div style={{background:C.blue,borderRadius:14,padding:"20px",marginBottom:14,position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",right:14,top:14}}><SpeakerBtn text={jobSpeech(selected)} light/></div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.55)",marginBottom:4}}>Kaam</div>
            <div style={{fontSize:21,fontWeight:900,color:"#fff",lineHeight:1.2}}>{selected.title}</div>
            <div style={{fontSize:28,fontWeight:900,color:"#fff",marginTop:6,letterSpacing:-1}}>₹{selected.dailyPay.toLocaleString("en-IN")}<span style={{fontSize:13,fontWeight:400,letterSpacing:0}}>/din</span></div>
            <div style={{position:"absolute",right:16,bottom:-8,fontSize:70,opacity:0.06}}>💼</div>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
            {[
              {icon:"📍",label:"Jagah",val:selected.location},
              {icon:"📏",label:"Doori",val:`${selected.distanceKm} km`},
              {icon:"👤",label:"Maalik",val:selected.employer},
              {icon:"📅",label:"Kitne din",val:selected.duration},
            ].map(({icon,label,val})=>(
              <div key={label} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"13px 12px"}}>
                <div style={{fontSize:18,marginBottom:3}}>{icon}</div>
                <div style={{fontSize:10,color:C.muted,fontWeight:600}}>{label}</div>
                <div style={{fontSize:13,fontWeight:700,color:C.charcoal,marginTop:2}}>{val}</div>
              </div>
            ))}
          </div>

          <div style={ss.card}>
            <div style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:7}}>Kaam ka Byora</div>
            <div style={{fontSize:13.5,color:C.charcoal,lineHeight:1.65}}>{selected.description}</div>
          </div>

          <div style={{...ss.card,background:C.blueLight,border:`1px solid #BFDBFE`}}>
            <div style={{fontSize:11,fontWeight:700,color:C.blue,marginBottom:3}}>Sampark karen</div>
            <div style={{fontSize:22,fontWeight:900,color:C.blue,letterSpacing:2}}>📞 {selected.contact}</div>
          </div>

          <div style={{...ss.card,background:badge.bg,border:`1px solid ${badge.col}30`}}>
            <div style={{fontSize:11,color:badge.col,fontWeight:700,marginBottom:6}}>Aapke haath ke hisaab se</div>
            <div style={{display:"flex",gap:3}}>
              {[...Array(5)].map((_,i)=><div key={i} style={{height:6,flex:1,borderRadius:3,background:i<Math.round(selected.total/20)?badge.col:C.border}}/>)}
            </div>
            <div style={{fontSize:10.5,color:C.muted,marginTop:6}}>Match score: {selected.total}/100 — {badge.label}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{background:C.blue,padding:"16px 20px 12px"}}>
        <div style={{color:"#fff",fontSize:19,fontWeight:800}}>Kaam Dhundho</div>
        <div style={{color:"rgba(255,255,255,0.5)",fontSize:10,marginTop:1}}>काम ढूंढो • Apne liye sahi kaam</div>
      </div>

      <div style={{padding:"14px 14px 90px"}}>
        {/* Search box */}
        <div style={{...ss.card,marginBottom:12}}>
          <div style={{fontSize:12,fontWeight:700,color:C.charcoal,marginBottom:10}}>Aapko kaunsa kaam chahiye?</div>
          <div style={{background:C.bg,border:`1.5px solid ${C.border}`,borderRadius:10,padding:"11px 13px",display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
            <span style={{fontSize:16}}>🔍</span>
            <input style={{flex:1,border:"none",background:"transparent",fontSize:14,color:C.charcoal,outline:"none",fontFamily:"inherit"}} placeholder="jaise: khet, silai, safai, maali..." value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doSearch(query)}/>
            {query&&<button onClick={()=>setQuery("")} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:16,padding:0}}>✕</button>}
          </div>
          <VoiceBtn listening={listening} onPress={()=>{
            if(listening){stop();return;}
            speak("Kya kaam chahiye? Bolein.");
            listen(t=>{setQuery(t);speak(`${t} ke liye dhundh raha hoon.`);setTimeout(()=>doSearch(t),600);});
          }} label="Bolke batayein — kaunsa kaam chahiye" activeLabel="Kaam sun raha hoon..."/>
          <button style={{...ss.primaryBtn(C.blue),marginTop:10}} onClick={()=>doSearch(query)}>🔍 Dhundho</button>
        </div>

        {/* Quick chips */}
        {!searched&&(
          <div style={ss.card}>
            <div style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:9}}>Jaldi choose karein</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
              {["Khet ka kaam","Rajmistri","Ghar ki safai","Silai darzi","Maali","Mandi kaam","Bakri charana","Loading"].map(q=>(
                <button key={q} onClick={()=>{setQuery(q);doSearch(q);}} style={{background:C.blueLight,border:`1px solid #BFDBFE`,borderRadius:20,padding:"7px 13px",color:C.blue,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{q}</button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {results&&(
          <div>
            <div style={{fontSize:11.5,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:10}}>{results.length} kaam mile — sab se behtar pehle</div>
            {results.map((job,idx)=>{
              const badge=matchBadge(job.skillScore);
              const isTop = idx===0;
              return(
                <div key={job.id} style={{...ss.card,border:`1px solid ${isTop?C.blue:C.border}`,cursor:"pointer",position:"relative"}} onClick={()=>setSelected(job)}>
                  {isTop&&<div style={{position:"absolute",top:-1,left:14,background:C.blue,color:"#fff",fontSize:9,fontWeight:700,padding:"2px 10px",borderRadius:"0 0 8px 8px",letterSpacing:0.5}}>SABSE BEHTAR</div>}
                  <div style={{marginTop:isTop?10:0}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                      <div style={{flex:1}}>
                        <div style={{fontSize:15,fontWeight:800,color:C.charcoal}}>{job.title}</div>
                        <div style={{fontSize:11.5,color:C.muted,marginTop:2}}>{job.employer} • {job.location}</div>
                      </div>
                      <div style={{textAlign:"right",marginLeft:10}}>
                        <div style={{fontSize:20,fontWeight:900,color:C.green}}>₹{job.dailyPay}</div>
                        <div style={{fontSize:9.5,color:C.muted}}>/din</div>
                      </div>
                    </div>

                    {/* Score bars */}
                    <div style={{display:"flex",gap:6,marginTop:10,alignItems:"center"}}>
                      <div style={{flex:1}}>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                          <span style={{fontSize:9.5,color:C.muted}}>💪 Skill match</span>
                          <span style={{fontSize:9.5,fontWeight:700,color:badge.col}}>{badge.label}</span>
                        </div>
                        <div style={{background:C.border,borderRadius:10,height:5,overflow:"hidden"}}>
                          <div style={{width:`${Math.min(100,(job.skillScore/40)*100)}%`,height:"100%",background:badge.col,borderRadius:10,transition:"width 0.5s"}}/>
                        </div>
                      </div>
                      <div style={{width:1,height:30,background:C.border}}/>
                      <div style={{width:70}}>
                        <div style={{fontSize:9.5,color:C.muted,marginBottom:2}}>📍 Doori</div>
                        <div style={{fontSize:13,fontWeight:800,color:job.distanceKm<=10?C.green:job.distanceKm<=20?C.gold:C.muted}}>{job.distanceKm} km</div>
                      </div>
                    </div>

                    <div style={{display:"flex",gap:6,marginTop:9,flexWrap:"wrap"}}>
                      <span style={{background:C.greenLight,color:C.green,fontSize:10,fontWeight:600,padding:"2px 9px",borderRadius:20}}>₹{job.payType==="monthly"?`${(job.payPerMonth||0).toLocaleString("en-IN")}/mah`:job.payPerDay+"/din"}</span>
                      <span style={{background:C.blueLight,color:C.blue,fontSize:10,fontWeight:600,padding:"2px 9px",borderRadius:20}}>📅 {job.duration}</span>
                      <span style={{background:C.bg,color:C.muted,fontSize:10,fontWeight:600,padding:"2px 9px",borderRadius:20,marginLeft:"auto"}}>{"Poora padho >"}</span>
                    </div>

                    {/* Listen btn */}
                    <div style={{marginTop:9}}>
                      <SpeakerBtn text={jobSpeech(job)} small/>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// ROOT APP — TAB SWITCHER
// ══════════════════════════════════════════════════════════════════════════

function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState(0);
  // phase 0 = dark bg fades in
  // phase 1 = logo letter-by-letter
  // phase 2 = tagline appears
  // phase 3 = grain + glow pulse
  // phase 4 = fade out → done

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 1600),
      setTimeout(() => setPhase(3), 2400),
      setTimeout(() => setPhase(4), 3600),
      setTimeout(() => onDone(), 4200),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  const letters = "KAMAAI".split("");
  const devanagari = "कमाई";

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: phase >= 4
        ? "transparent"
        : "linear-gradient(160deg, #0F1F0F 0%, #1A3A1A 50%, #0D1A0D 100%)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      opacity: phase >= 4 ? 0 : 1,
      transition: phase >= 4 ? "opacity 0.6s ease" : "opacity 0.5s ease",
      zIndex: 1000,
      overflow: "hidden",
    }}>

      {/* Animated grain overlay */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E")`,
        opacity: phase >= 3 ? 0.6 : 0,
        transition: "opacity 0.8s",
        pointerEvents: "none",
      }} />

      {/* Glow circle */}
      <div style={{
        position: "absolute",
        width: 280, height: 280,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(200,80,10,0.18) 0%, transparent 70%)",
        opacity: phase >= 3 ? 1 : 0,
        transform: phase >= 3 ? "scale(1)" : "scale(0.3)",
        transition: "all 1.2s cubic-bezier(0.34,1.56,0.64,1)",
      }} />

      {/* Saffron ring */}
      <div style={{
        position: "absolute",
        width: 200, height: 200,
        borderRadius: "50%",
        border: "1px solid rgba(200,80,10,0.25)",
        opacity: phase >= 3 ? 1 : 0,
        transform: phase >= 3 ? "scale(1)" : "scale(0.1)",
        transition: "all 1.4s cubic-bezier(0.34,1.56,0.64,1) 0.1s",
      }} />

      {/* Main logo */}
      <div style={{ position: "relative", textAlign: "center" }}>

        {/* Devanagari */}
        <div style={{
          fontSize: 18,
          color: "rgba(200,80,10,0.7)",
          letterSpacing: 8,
          marginBottom: 10,
          opacity: phase >= 2 ? 1 : 0,
          transform: phase >= 2 ? "translateY(0)" : "translateY(10px)",
          transition: "all 0.6s ease",
          fontWeight: 300,
        }}>
          {devanagari}
        </div>

        {/* KAMAAI letters */}
        <div style={{ display: "flex", alignItems: "baseline", gap: 2 }}>
          {letters.map((l, i) => (
            <span
              key={i}
              style={{
                fontSize: i < 6 ? 58 : 42,
                fontWeight: 900,
                color: i === 0 ? "#C8500A"
                     : i === letters.length - 1 ? "rgba(200,80,10,0.6)"
                     : "#FFFFFF",
                fontFamily: "'Helvetica Neue', Arial, sans-serif",
                letterSpacing: -2,
                lineHeight: 1,
                opacity: phase >= 1 ? 1 : 0,
                transform: phase >= 1 ? "translateY(0) scale(1)" : "translateY(30px) scale(0.7)",
                transition: `all 0.5s cubic-bezier(0.34,1.4,0.64,1) ${i * 90}ms`,
                textShadow: i === 0 ? "0 0 40px rgba(200,80,10,0.5)" : "none",
              }}
            >
              {l}
            </span>
          ))}
        </div>

        {/* Tagline */}
        <div style={{
          marginTop: 16,
          fontSize: 11,
          color: "rgba(255,255,255,0.45)",
          letterSpacing: 3,
          textTransform: "uppercase",
          fontWeight: 400,
          opacity: phase >= 2 ? 1 : 0,
          transform: phase >= 2 ? "translateY(0)" : "translateY(8px)",
          transition: "all 0.7s ease 0.2s",
        }}>
          Aapka Kaam • Aapki Kamai • Aapki Izzat
        </div>

        {/* Divider line */}
        <div style={{
          margin: "16px auto 0",
          height: 1,
          width: phase >= 3 ? 120 : 0,
          background: "linear-gradient(90deg, transparent, rgba(200,80,10,0.6), transparent)",
          transition: "width 0.8s ease",
        }} />

        {/* Sub-tagline */}
        <div style={{
          marginTop: 12,
          fontSize: 10,
          color: "rgba(255,255,255,0.25)",
          letterSpacing: 1.5,
          opacity: phase >= 3 ? 1 : 0,
          transition: "opacity 0.8s ease 0.3s",
        }}>
          India ke 45 crore kaamgaron ke liye
        </div>
      </div>

      {/* Bottom loading bar */}
      <div style={{
        position: "absolute", bottom: 50,
        width: 100,
        height: 2,
        borderRadius: 2,
        background: "rgba(255,255,255,0.08)",
        overflow: "hidden",
        opacity: phase >= 2 ? 1 : 0,
        transition: "opacity 0.4s",
      }}>
        <div style={{
          height: "100%",
          background: "linear-gradient(90deg, #C8500A, #E8820A)",
          borderRadius: 2,
          width: phase === 2 ? "40%" : phase === 3 ? "80%" : phase >= 4 ? "100%" : "0%",
          transition: "width 0.9s ease",
        }} />
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// AUTH SCREEN — Login / Register
// ══════════════════════════════════════════════════════════════════════════

// ══════════════════════════════════════════════════════════════════════════
// AUTH SCREEN — Phone + OTP Register, Phone + Password Login
// ══════════════════════════════════════════════════════════════════════════
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("welcome"); // welcome | login | register
  const [step, setStep] = useState(1); // register: 1=details, 2=otp, 3=password
  const [form, setForm] = useState({ name:"", location:"", phone:"", password:"", otp:"" });
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [error, setError] = useState("");
  const [users, setUsers] = useState(() => { try { return JSON.parse(localStorage.getItem("kamaai_users")||"[]"); } catch { return []; } });
  const [sending, setSending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef(null);

  const saveUsers = (u) => { setUsers(u); localStorage.setItem("kamaai_users", JSON.stringify(u)); };

  const speakAuth = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "hi-IN"; u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  const sendOtp = () => {
    if (!/^[6-9]\d{9}$/.test(form.phone)) { setError("Sahi 10-ank ka phone number daalen"); return; }
    setSending(true);
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(otp);
    setTimeout(() => {
      setSending(false);
      setOtpSent(true);
      setError("");
      setCountdown(30);
      setStep(2);
      speakAuth("OTP bhej diya. Apna OTP daalen.");
      // Show OTP in alert for demo (in prod this would be SMS)
      setTimeout(() => alert(`[DEMO] Aapka OTP hai: ${otp}\n(Real app mein yeh SMS se aata)`), 300);
    }, 1200);
  };

  const startCountdown = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setCountdown(30);
    timerRef.current = setInterval(() => {
      setCountdown(c => { if (c <= 1) { clearInterval(timerRef.current); return 0; } return c-1; });
    }, 1000);
  };

  useEffect(() => { if (otpSent) startCountdown(); return () => clearInterval(timerRef.current); }, [otpSent]);

  const verifyOtp = () => {
    if (form.otp !== generatedOtp) { setError("OTP galat hai"); return; }
    setError("");
    setStep(3);
    speakAuth("OTP sahi hai. Ab apna password chunein.");
  };

  const completeRegister = () => {
    if (form.password.length < 4) { setError("Password kam se kam 4 akshar ka hona chahiye"); return; }
    if (users.find(u => u.phone === form.phone)) { setError("Yeh number pehle se registered hai"); return; }
    const newUser = { id: Date.now(), name: form.name.trim(), location: form.location.trim(), phone: form.phone, password: form.password };
    const updated = [...users, newUser];
    saveUsers(updated);
    localStorage.setItem("kamaai_current_user", JSON.stringify(newUser));
    speakAuth(`${form.name}, aapka account ban gaya. Kamaai mein swagat hai!`);
    setTimeout(() => onAuth(newUser), 700);
  };

  const doLogin = () => {
    const found = users.find(u => u.phone === form.phone);
    if (!found) { setError("Yeh number registered nahi hai"); return; }
    if (found.password !== form.password) { setError("Password galat hai"); return; }
    localStorage.setItem("kamaai_current_user", JSON.stringify(found));
    speakAuth(`${found.name}, phir se swagat hai!`);
    setTimeout(() => onAuth(found), 600);
  };

  const inp = (field, placeholder, type="text", maxLen) => (
    <input
      style={{ ...ss.input, marginBottom: 12 }}
      type={type} placeholder={placeholder}
      value={form[field]}
      maxLength={maxLen}
      onChange={e => { setForm(f => ({...f, [field]: e.target.value})); setError(""); }}
    />
  );

  const stepDots = (total, cur) => (
    <div style={{ display:"flex", gap:5 }}>
      {Array.from({length:total}).map((_,i) => (
        <div key={i} style={{ width:8, height:8, borderRadius:4, background: i<cur ? C.white : "rgba(255,255,255,0.25)", transition:"background 0.3s" }}/>
      ))}
    </div>
  );

  // ── WELCOME ──────────────────────────────────────────────────────────────
  if (mode === "welcome") return (
    <div style={{ minHeight:"100vh", background:C.bg, display:"flex", flexDirection:"column", maxWidth:420, margin:"0 auto" }}>
      <div style={{ background:`linear-gradient(160deg, #0F1F0F 0%, ${C.green} 100%)`, padding:"56px 26px 38px", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:-40, right:-40, width:160, height:160, borderRadius:"50%", border:`1px solid ${C.saffron}30` }}/>
        <div style={{ position:"absolute", top:-20, right:-20, width:100, height:100, borderRadius:"50%", border:`1px solid ${C.saffron}20` }}/>
        <div style={{ fontSize:13, color:`${C.saffron}CC`, letterSpacing:4, marginBottom:8, fontWeight:600 }}>कमाई</div>
        <div style={{ fontSize:44, fontWeight:900, color:C.white, letterSpacing:-2, lineHeight:1 }}>KAMAAI</div>
        <div style={{ fontSize:12, color:"rgba(255,255,255,0.5)", marginTop:8, lineHeight:1.6 }}>Aapka Kaam • Aapki Kamai • Aapki Izzat</div>
        <div style={{ display:"flex", gap:8, marginTop:22 }}>
          {[{icon:"📒",label:"Kaam Khata",col:C.green},{icon:"🔍",label:"Kaam Dhundho",col:C.blue},{icon:"🧺",label:"Haath ka Kaam",col:C.purple},{icon:"🌾",label:"Mandi Bhav",col:C.gold}].map(m => (
            <div key={m.label} style={{ flex:1, background:"rgba(255,255,255,0.07)", borderRadius:9, padding:"8px 4px", textAlign:"center", border:`1px solid ${m.col}40` }}>
              <div style={{ fontSize:17, marginBottom:3 }}>{m.icon}</div>
              <div style={{ fontSize:8, color:"rgba(255,255,255,0.5)", fontWeight:600, lineHeight:1.3 }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ padding:"28px 22px", flex:1 }}>
        <div style={{ fontSize:17, fontWeight:800, color:C.charcoal, marginBottom:5 }}>Shuru karein</div>
        <div style={{ fontSize:12.5, color:C.muted, marginBottom:24, lineHeight:1.65 }}>Aapka sab data sirf aapke phone mein. Koi bhi nahi dekh sakta.</div>
        <button onClick={() => { setMode("register"); setStep(1); }}
          style={{ background:C.green, color:C.white, border:"none", borderRadius:13, padding:"16px 0", width:"100%", fontSize:15, fontWeight:800, cursor:"pointer", fontFamily:"inherit", marginBottom:11, boxShadow:`0 4px 20px ${C.green}55` }}>
          ✨ Naya Account Banayein
        </button>
        <button onClick={() => setMode("login")}
          style={{ background:C.card, color:C.charcoal, border:`1.5px solid ${C.border}`, borderRadius:13, padding:"15px 0", width:"100%", fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>
          🔑 Login Karein
        </button>
        <div style={{ textAlign:"center", marginTop:20, fontSize:11, color:C.muted, lineHeight:1.8 }}>
          Phone number se register • OTP se verify<br/>Koi email nahi • Koi paper nahi
        </div>
      </div>
    </div>
  );

  // ── REGISTER ─────────────────────────────────────────────────────────────
  if (mode === "register") {
    const headers = ["Aapki Jankari", "OTP Verify Karein", "Password Banayein"];
    return (
      <div style={{ minHeight:"100vh", background:C.bg, maxWidth:420, margin:"0 auto" }}>
        <div style={{ background:C.green, padding:"18px 18px 14px", display:"flex", alignItems:"center", gap:12 }}>
          <button onClick={() => { setMode("welcome"); setStep(1); setForm({name:"",location:"",phone:"",password:"",otp:""}); setError(""); setOtpSent(false); }}
            style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:8, color:C.white, padding:"6px 12px", fontSize:13, cursor:"pointer" }}>{"<"}</button>
          <div style={{ flex:1 }}>
            <div style={{ color:C.white, fontSize:16, fontWeight:800 }}>{headers[step-1]}</div>
            <div style={{ color:"rgba(255,255,255,0.5)", fontSize:10, marginTop:1 }}>Naya account — Step {step} of 3</div>
          </div>
          {stepDots(3, step)}
        </div>

        <div style={{ padding:"22px 18px" }}>
          {/* STEP 1: Details */}
          {step === 1 && <>
            <div style={{ fontSize:13, color:C.muted, marginBottom:18, lineHeight:1.6 }}>Apni jankari bharein. Yeh sirf aapke phone mein rahegi.</div>
            <label style={ss.label}>Aapka Poora Naam *</label>
            {inp("name","Jaise: Ramesh Kumar ya Savita Devi")}
            <label style={ss.label}>Aapka Shahar / Gaon *</label>
            {inp("location","Jaise: Sehore, MP ya Balaghat Gaon")}
            <label style={ss.label}>Mobile Number *</label>
            <div style={{ position:"relative", marginBottom:12 }}>
              <div style={{ position:"absolute", left:13, top:"50%", transform:"translateY(-50%)", fontSize:14, color:C.muted, fontWeight:600 }}>+91</div>
              <input style={{ ...ss.input, paddingLeft:44 }} type="tel" placeholder="10-ank ka number" maxLength={10}
                value={form.phone} onChange={e => { setForm(f=>({...f,phone:e.target.value.replace(/\D/,"")})); setError(""); }}/>
            </div>
            {error && <div style={{ color:C.red, fontSize:12, marginBottom:10, fontWeight:600 }}>{error}</div>}
            <button onClick={sendOtp} disabled={sending}
              style={{ ...ss.primaryBtn(C.green), opacity: sending?0.7:1 }}>
              {sending ? "⏳ OTP bhej raha hoon..." : "📱 OTP Bhejo"}
            </button>
          </>}

          {/* STEP 2: OTP */}
          {step === 2 && <>
            <div style={{ fontSize:13, color:C.muted, marginBottom:6, lineHeight:1.6 }}>
              +91 {form.phone} par OTP bheja gaya.
            </div>
            <div style={{ background:C.goldLight, border:`1px solid ${C.gold}50`, borderRadius:10, padding:"10px 13px", fontSize:12, color:C.gold, marginBottom:18, fontWeight:600 }}>
              ⚠️ Demo mode: OTP alert box mein dekhen
            </div>
            <label style={ss.label}>6-Ank OTP *</label>
            <input style={{ ...ss.input, fontSize:22, fontWeight:900, letterSpacing:8, textAlign:"center", marginBottom:12 }}
              type="tel" placeholder="------" maxLength={6}
              value={form.otp} onChange={e => { setForm(f=>({...f,otp:e.target.value.replace(/\D/,"")})); setError(""); }}/>
            {error && <div style={{ color:C.red, fontSize:12, marginBottom:10, fontWeight:600 }}>{error}</div>}
            <button onClick={verifyOtp} style={ss.primaryBtn(C.green)}>✓ OTP Verify Karein</button>
            <div style={{ textAlign:"center", marginTop:12 }}>
              {countdown > 0
                ? <span style={{ fontSize:12, color:C.muted }}>Dobara bhejein {countdown}s mein</span>
                : <button onClick={() => { const o=String(Math.floor(100000+Math.random()*900000)); setGeneratedOtp(o); setOtpSent(true); startCountdown(); alert(`[DEMO] Naaya OTP: ${o}`); }}
                    style={{ background:"none", border:"none", color:C.green, fontSize:12, fontWeight:600, cursor:"pointer" }}>OTP dobara bhejein</button>}
            </div>
          </>}

          {/* STEP 3: Password */}
          {step === 3 && <>
            <div style={{ fontSize:13, color:C.muted, marginBottom:18, lineHeight:1.6 }}>
              Ek password banayein. Yeh aapke login ke liye zaroori hoga.
            </div>
            <label style={ss.label}>Password *</label>
            {inp("password","Kam se kam 4 akshar","password")}
            {error && <div style={{ color:C.red, fontSize:12, marginBottom:10, fontWeight:600 }}>{error}</div>}
            <button onClick={completeRegister} style={ss.primaryBtn(C.green)}>✓ Account Banayein</button>
          </>}

          <div style={{ height:10 }}/>
          <button onClick={() => setMode("login")} style={{ background:"transparent", border:"none", color:C.green, fontSize:12.5, fontWeight:600, cursor:"pointer", width:"100%", fontFamily:"inherit" }}>
            Pehle se account hai? Login karein →
          </button>
        </div>
      </div>
    );
  }

  // ── LOGIN ─────────────────────────────────────────────────────────────────
  if (mode === "login") return (
    <div style={{ minHeight:"100vh", background:C.bg, maxWidth:420, margin:"0 auto" }}>
      <div style={{ background:C.charcoal, padding:"18px 18px 14px", display:"flex", alignItems:"center", gap:12 }}>
        <button onClick={() => { setMode("welcome"); setError(""); setForm({name:"",location:"",phone:"",password:"",otp:""}); }}
          style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:8, color:C.white, padding:"6px 12px", fontSize:13, cursor:"pointer" }}>{"<"}</button>
        <div><div style={{ color:C.white, fontSize:16, fontWeight:800 }}>Wapas Aaye!</div><div style={{ color:"rgba(255,255,255,0.45)", fontSize:10, marginTop:1 }}>Login karein</div></div>
      </div>
      <div style={{ padding:"26px 18px" }}>
        <label style={ss.label}>Mobile Number</label>
        <div style={{ position:"relative", marginBottom:12 }}>
          <div style={{ position:"absolute", left:13, top:"50%", transform:"translateY(-50%)", fontSize:14, color:C.muted, fontWeight:600 }}>+91</div>
          <input style={{ ...ss.input, paddingLeft:44 }} type="tel" placeholder="10-ank ka number" maxLength={10}
            value={form.phone} onChange={e => { setForm(f=>({...f,phone:e.target.value.replace(/\D/,"")})); setError(""); }}/>
        </div>
        <label style={ss.label}>Password</label>
        {inp("password","Aapka password","password")}
        {error && <div style={{ color:C.red, fontSize:12, marginBottom:10, fontWeight:600 }}>{error}</div>}
        <button onClick={doLogin} style={ss.primaryBtn(C.saffron)}>🔑 Login Karein</button>
        <div style={{ height:10 }}/>
        <button onClick={() => { setMode("register"); setStep(1); setError(""); setForm({name:"",location:"",phone:"",password:"",otp:""}); setOtpSent(false); }}
          style={{ background:"transparent", border:"none", color:C.green, fontSize:12.5, fontWeight:600, cursor:"pointer", width:"100%", fontFamily:"inherit" }}>
          Naya account banayein →
        </button>

        {/* Quick pick registered users */}
        {users.length > 0 && <>
          <div style={{ display:"flex", alignItems:"center", gap:10, margin:"20px 0 12px" }}>
            <div style={{ flex:1, height:1, background:C.border }}/><span style={{ fontSize:11, color:C.muted }}>YA CHUNEIN</span><div style={{ flex:1, height:1, background:C.border }}/>
          </div>
          {users.map(u => (
            <button key={u.id} onClick={() => { setForm(f=>({...f,phone:u.phone})); speakAuth(`${u.name} chunaa. Ab password daalen.`); }}
              style={{ background:form.phone===u.phone?C.greenLight:C.card, border:`1.5px solid ${form.phone===u.phone?C.green:C.border}`, borderRadius:10, padding:"11px 13px", width:"100%", display:"flex", alignItems:"center", gap:10, cursor:"pointer", fontFamily:"inherit", marginBottom:8, textAlign:"left" }}>
              <div style={{ width:34, height:34, borderRadius:"50%", background:C.green, display:"flex", alignItems:"center", justifyContent:"center", color:C.white, fontSize:15, fontWeight:700, flexShrink:0 }}>{u.name[0].toUpperCase()}</div>
              <div>
                <div style={{ fontSize:13.5, fontWeight:700, color:C.charcoal }}>{u.name}</div>
                <div style={{ fontSize:10.5, color:C.muted }}>{u.location} • +91 {u.phone}</div>
              </div>
              {form.phone===u.phone && <div style={{ marginLeft:"auto", fontSize:15, color:C.green }}>✓</div>}
            </button>
          ))}
        </>}
      </div>
    </div>
  );
  return null;
}

// ══════════════════════════════════════════════════════════════════════════
// MODULE: MANDI BHAV (Farmer Market Prices)
// ══════════════════════════════════════════════════════════════════════════
const MANDI_DATA = [
  { id:1, category:"Anaaj", icon:"🌾", name:"Gehu (Wheat)",     unit:"quintal", min:2100, max:2450, modal:2280, trend:"up",   mandis:["Bhopal","Sehore","Indore","Vidisha"] },
  { id:2, category:"Anaaj", icon:"🌽", name:"Makka (Maize)",    unit:"quintal", min:1850, max:2100, modal:1980, trend:"flat", mandis:["Jabalpur","Narsinghpur","Hoshangabad"] },
  { id:3, category:"Anaaj", icon:"🍚", name:"Dhan (Paddy)",     unit:"quintal", min:2183, max:2350, modal:2220, trend:"up",   mandis:["Balaghat","Mandla","Seoni"] },
  { id:4, category:"Dahaniya", icon:"🫘", name:"Soyabean",      unit:"quintal", min:4100, max:4850, modal:4520, trend:"down", mandis:["Ujjain","Dewas","Shajapur"] },
  { id:5, category:"Dahaniya", icon:"🟡", name:"Chana (Gram)",  unit:"quintal", min:5200, max:5800, modal:5480, trend:"up",   mandis:["Damoh","Sagar","Tikamgarh"] },
  { id:6, category:"Dahaniya", icon:"🔴", name:"Masoor (Lentil)",unit:"quintal",min:5500, max:6200, modal:5850, trend:"flat", mandis:["Guna","Ashok Nagar"] },
  { id:7, category:"Sabzi",    icon:"🧅", name:"Pyaaz (Onion)", unit:"quintal", min:800,  max:2400, modal:1600, trend:"up",   mandis:["Mandsaur","Ratlam","Neemuch"] },
  { id:8, category:"Sabzi",    icon:"🍅", name:"Tamatar (Tomato)",unit:"quintal",min:400, max:3200, modal:1800, trend:"down", mandis:["Chhindwara","Betul"] },
  { id:9, category:"Sabzi",    icon:"🥔", name:"Aloo (Potato)", unit:"quintal", min:600,  max:1400, modal:950,  trend:"flat", mandis:["Gwalior","Bhind","Morena"] },
  { id:10,category:"Sabzi",    icon:"🥬", name:"Patta Gobhi",   unit:"quintal", min:300,  max:900,  modal:550,  trend:"down", mandis:["Bhopal","Indore"] },
  { id:11,category:"Fruits",   icon:"🍌", name:"Kela (Banana)", unit:"dozen",   min:18,   max:45,   modal:30,   trend:"flat", mandis:["Burhanpur","Khandwa"] },
  { id:12,category:"Fruits",   icon:"🍊", name:"Santra (Orange)",unit:"dozen",  min:25,   max:80,   modal:55,   trend:"up",   mandis:["Chhindwara","Nagpur border"] },
  { id:13,category:"Masale",   icon:"🌶️", name:"Mirchi (Chilli)",unit:"quintal",min:6000, max:14000,modal:9500, trend:"up",   mandis:["Khargone","Barwani"] },
  { id:14,category:"Masale",   icon:"🧄", name:"Lahsun (Garlic)",unit:"quintal",min:8000, max:22000,modal:15000,trend:"up",   mandis:["Mandsaur","Neemuch"] },
];

const CATS = ["Sab", "Anaaj", "Dahaniya", "Sabzi", "Fruits", "Masale"];

function MandiBhav() {
  const [cat, setCat] = useState("Sab");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const { listen, stop, listening } = useVoiceInput();

  const filtered = MANDI_DATA.filter(d =>
    (cat === "Sab" || d.category === cat) &&
    (d.name.toLowerCase().includes(search.toLowerCase()) || d.category.toLowerCase().includes(search.toLowerCase()))
  );

  const trendIcon = (t) => t === "up" ? "↑" : t === "down" ? "↓" : "→";
  const trendCol  = (t) => t === "up" ? C.green : t === "down" ? C.red : C.muted;

  const itemSpeech = (d) => `${d.name}. Aaj ka bhaav: Kam se kam ${d.min} rupaye, zyada se zyada ${d.max} rupaye, modal bhaav ${d.modal} rupaye pratee ${d.unit}. Mandi: ${d.mandis.join(", ")}.`;

  if (selected) {
    const d = selected;
    const range = d.max - d.min;
    const modalPct = range > 0 ? ((d.modal - d.min) / range) * 100 : 50;
    return (
      <div>
        <div style={{ background:C.gold, padding:"16px 18px 12px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div><div style={{ color:C.white, fontSize:18, fontWeight:800 }}>{d.icon} {d.name}</div><div style={{ color:"rgba(255,255,255,0.6)", fontSize:10, marginTop:1 }}>Aaj ka Mandi Bhaav</div></div>
          <button onClick={() => setSelected(null)} style={{ background:"rgba(255,255,255,0.2)", border:"none", borderRadius:8, color:C.white, padding:"6px 13px", fontSize:13, cursor:"pointer" }}>{"<"} Wapas</button>
        </div>
        <div style={{ padding:"16px 16px 90px" }}>
          {/* Price banner */}
          <div style={{ background:C.gold, borderRadius:14, padding:"20px", marginBottom:12, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", right:14, top:14 }}>
              <SpeakerBtn text={itemSpeech(d)} light />
            </div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.6)", textTransform:"uppercase", letterSpacing:1, marginBottom:4 }}>Modal Bhaav (Sabse Zyada Bikwali)</div>
            <div style={{ fontSize:46, fontWeight:900, color:C.white, lineHeight:1, letterSpacing:-2 }}>₹{d.modal.toLocaleString("en-IN")}</div>
            <div style={{ fontSize:13, color:"rgba(255,255,255,0.6)", marginTop:5 }}>Pratee {d.unit} • {d.category}</div>
            <div style={{ position:"absolute", right:16, bottom:-6, fontSize:70, opacity:0.07 }}>₹</div>
          </div>

          {/* Min-Max range */}
          <div style={{ ...ss.card }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:1, marginBottom:12 }}>Aaj ka Bhaav Range</div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
              <div><div style={{ fontSize:10, color:C.muted }}>Kam se Kam</div><div style={{ fontSize:22, fontWeight:900, color:C.red }}>₹{d.min.toLocaleString("en-IN")}</div></div>
              <div style={{ textAlign:"right" }}><div style={{ fontSize:10, color:C.muted }}>Zyada se Zyada</div><div style={{ fontSize:22, fontWeight:900, color:C.green }}>₹{d.max.toLocaleString("en-IN")}</div></div>
            </div>
            {/* Range bar */}
            <div style={{ background:C.border, borderRadius:20, height:10, overflow:"hidden", marginBottom:6, position:"relative" }}>
              <div style={{ position:"absolute", left:0, top:0, height:"100%", width:"100%", background:`linear-gradient(90deg, ${C.red}, ${C.gold}, ${C.green})`, borderRadius:20 }}/>
              {/* Modal marker */}
              <div style={{ position:"absolute", top:-3, left:`${modalPct}%`, transform:"translateX(-50%)", width:16, height:16, borderRadius:"50%", background:C.white, border:`3px solid ${C.charcoal}`, boxShadow:"0 2px 6px rgba(0,0,0,0.2)" }}/>
            </div>
            <div style={{ textAlign:"center", fontSize:11, color:C.muted }}>Modal bhaav ▲ ₹{d.modal.toLocaleString("en-IN")}</div>
          </div>

          {/* Trend */}
          <div style={{ ...ss.card, background: d.trend==="up"?C.greenLight:d.trend==="down"?C.redLight:C.bg, border:`1px solid ${trendCol(d.trend)}30` }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ fontSize:28, fontWeight:900, color:trendCol(d.trend) }}>{trendIcon(d.trend)}</div>
              <div>
                <div style={{ fontSize:13, fontWeight:700, color:C.charcoal }}>{d.trend==="up"?"Bhaav badh raha hai":d.trend==="down"?"Bhaav gir raha hai":"Bhaav stable hai"}</div>
                <div style={{ fontSize:11, color:C.muted, marginTop:2 }}>{d.trend==="up"?"Abhi bechna faydamand ho sakta hai":d.trend==="down"?"Thoda intezaar karna behtar ho sakta hai":"Bhaav mein koi bada badlaav nahi"}</div>
              </div>
            </div>
          </div>

          {/* Mandis */}
          <div style={ss.card}>
            <div style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:1, marginBottom:10 }}>Kahan ka Bhaav</div>
            {d.mandis.map((m,i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:10, paddingBottom: i<d.mandis.length-1?10:0, marginBottom:i<d.mandis.length-1?10:0, borderBottom:i<d.mandis.length-1?`1px solid ${C.border}`:"none" }}>
                <div style={{ width:32, height:32, borderRadius:"50%", background:C.goldLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, flexShrink:0 }}>🏪</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:C.charcoal }}>{m} Mandi</div>
                  <div style={{ fontSize:10.5, color:C.muted }}>Bhaav range: ₹{d.min.toLocaleString("en-IN")} - ₹{d.max.toLocaleString("en-IN")}</div>
                </div>
                <div style={{ fontSize:14, fontWeight:800, color:C.gold }}>₹{d.modal.toLocaleString("en-IN")}</div>
              </div>
            ))}
          </div>

          {/* Advice box */}
          <div style={{ ...ss.card, background:C.charcoal }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.saffron, marginBottom:6 }}>💡 Kisan Salah</div>
            <div style={{ fontSize:12, color:"rgba(255,255,255,0.75)", lineHeight:1.65 }}>
              {d.trend==="up"
                ? `${d.name} ka bhaav upar ja raha hai. Agar aapke paas storage ki suvidha hai toh thoda aur ruk sakte hain. Warna modal bhaav ₹${d.modal.toLocaleString("en-IN")} pe bechna sahi rahega.`
                : d.trend==="down"
                ? `${d.name} ka bhaav neeche aa raha hai. Agar maaal ready hai toh jaldi bechen. Intezaar karna nuksan kar sakta hai.`
                : `${d.name} ka bhaav stable hai. Aap apni zaroorat ke hisaab se kabhi bhi bech sakte hain. Modal bhaav ₹${d.modal.toLocaleString("en-IN")} sahi reference hai.`}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ background:C.gold, padding:"16px 18px 12px" }}>
        <div style={{ color:C.white, fontSize:19, fontWeight:800 }}>Mandi Bhav</div>
        <div style={{ color:"rgba(255,255,255,0.6)", fontSize:10, marginTop:1 }}>मंडी भाव • Aaj ka bhaav jaanen</div>
      </div>
      <div style={{ padding:"14px 14px 90px" }}>
        {/* Search */}
        <div style={{ ...ss.card, marginBottom:10 }}>
          <div style={{ background:C.bg, border:`1.5px solid ${C.border}`, borderRadius:10, padding:"10px 12px", display:"flex", alignItems:"center", gap:8, marginBottom:9 }}>
            <span style={{ fontSize:16 }}>🔍</span>
            <input style={{ flex:1, border:"none", background:"transparent", fontSize:13.5, color:C.charcoal, outline:"none", fontFamily:"inherit" }}
              placeholder="Fasal ya sabzi ka naam likhein..." value={search} onChange={e => setSearch(e.target.value)}/>
            {search && <button onClick={()=>setSearch("")} style={{ background:"none", border:"none", color:C.muted, cursor:"pointer", fontSize:15 }}>✕</button>}
          </div>
          <VoiceBtn listening={listening} onPress={() => {
            if(listening){stop();return;}
            speak("Kaunsi fasal ka bhaav chahiye?");
            listen(t => { setSearch(t); speak(`${t} dhundh raha hoon.`); });
          }} label="Fasal ka naam bolein" activeLabel="Sun raha hoon..."/>
        </div>

        {/* Category chips */}
        <div style={{ display:"flex", gap:7, overflowX:"auto", paddingBottom:8, marginBottom:10 }}>
          {CATS.map(c => (
            <button key={c} onClick={()=>setCat(c)}
              style={{ background:cat===c?C.gold:C.card, color:cat===c?C.white:C.muted, border:`1.5px solid ${cat===c?C.gold:C.border}`, borderRadius:20, padding:"6px 14px", fontSize:12, fontWeight:700, cursor:"pointer", whiteSpace:"nowrap", fontFamily:"inherit", flexShrink:0 }}>
              {c}
            </button>
          ))}
        </div>

        {/* Last updated notice */}
        <div style={{ background:C.goldLight, border:`1px solid ${C.gold}40`, borderRadius:9, padding:"9px 13px", fontSize:11, color:C.gold, marginBottom:12, fontWeight:600 }}>
          📅 Aaj ke bhaav — {new Date().toLocaleDateString("hi-IN",{day:"numeric",month:"long",year:"numeric"})} • Madhya Pradesh Mandi
        </div>

        {/* Items */}
        {filtered.map(d => (
          <div key={d.id} style={{ ...ss.card, cursor:"pointer" }} onClick={() => { setSelected(d); speak(itemSpeech(d)); }}>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:44, height:44, borderRadius:10, background:C.goldLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, flexShrink:0 }}>{d.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:14.5, fontWeight:800, color:C.charcoal }}>{d.name}</div>
                <div style={{ fontSize:10.5, color:C.muted, marginTop:2 }}>Pratee {d.unit} • {d.category}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:18, fontWeight:900, color:C.gold }}>₹{d.modal.toLocaleString("en-IN")}</div>
                <div style={{ fontSize:10, color:trendCol(d.trend), fontWeight:700 }}>{trendIcon(d.trend)} {d.trend==="up"?"Badh raha":d.trend==="down"?"Gir raha":"Stable"}</div>
              </div>
            </div>
            {/* Mini range bar */}
            <div style={{ marginTop:10 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:9.5, color:C.muted, marginBottom:3 }}>
                <span style={{ color:C.red, fontWeight:600 }}>₹{d.min.toLocaleString("en-IN")}</span>
                <span style={{ color:C.muted }}>Range</span>
                <span style={{ color:C.green, fontWeight:600 }}>₹{d.max.toLocaleString("en-IN")}</span>
              </div>
              <div style={{ background:C.border, borderRadius:10, height:5, overflow:"hidden" }}>
                <div style={{ width:"100%", height:"100%", background:`linear-gradient(90deg,${C.red},${C.gold},${C.green})`, borderRadius:10 }}/>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// UPDATED: Artisan with Contact + Chat before order
// (replaces old ArtisanModule — same export name)
// ══════════════════════════════════════════════════════════════════════════
function ArtisanModule() {
  const ARTISAN_SEED_V2 = [
    { id:1, name:"Uuni Shawl", price:480, daysToMake:7, delivery:"both", speedpostCost:80, contact:"9876501234",
      orders:[{ id:101, buyer:"Meena - Jabalpur", advance:240, status:"advance_paid", date:daysAgo(2),
        chat:[{from:"buyer",msg:"Kya yeh shawl 100% uun ka hai?",time:"10:30"},{from:"seller",msg:"Haan ji, poora pure wool. Haath se buna hua.",time:"10:45"}] }] },
    { id:2, name:"Mitti ka Ghada", price:220, daysToMake:3, delivery:"pickup", speedpostCost:0, contact:"9765401234", orders:[] },
    { id:3, name:"Baandhni Dupatta", price:650, daysToMake:10, delivery:"both", speedpostCost:100, contact:"9812300012", orders:[] },
  ];

  const [products, setProducts] = useState(()=>{ try{const d=localStorage.getItem("art_p2");return d?JSON.parse(d):ARTISAN_SEED_V2;}catch{return ARTISAN_SEED_V2;} });
  const [screen, setScreen] = useState("home");
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({name:"",price:"",daysToMake:"",delivery:"both",speedpostCost:"80",contact:""});
  const [newBuyer, setNewBuyer] = useState("");
  const [showAddOrder, setShowAddOrder] = useState(false);
  const [chatScreen, setChatScreen] = useState(null); // {productId, orderId or null (pre-order)}
  const [chatMsg, setChatMsg] = useState("");
  const { listen, stop, listening } = useVoiceInput();


  useEffect(()=>{ try{localStorage.setItem("art_p2",JSON.stringify(products));}catch{} },[products]);
  useEffect(()=>{ if(toast){const t=setTimeout(()=>setToast(null),2500);return()=>clearTimeout(t);} },[toast]);

  const P = products.find(pr=>pr.id===selected?.id);

  const saveProduct = () => {
    if(!form.name||!form.price||!form.daysToMake){speak("Naam, daam aur din — teeno batayein.");setToast({msg:"Sab bharein",type:"err"});return;}
    setProducts(p=>[{id:Date.now(),name:form.name,price:parseInt(form.price),daysToMake:parseInt(form.daysToMake),delivery:form.delivery,speedpostCost:parseInt(form.speedpostCost)||0,contact:form.contact,orders:[],...p}]);
    speak(`${form.name} list ho gayi.`);setToast({msg:"List ho gayi ✓",type:"ok"});
    setForm({name:"",price:"",daysToMake:"",delivery:"both",speedpostCost:"80",contact:""});setScreen("home");
  };

  const sendChatMsg = (pid, oid) => {
    if (!chatMsg.trim()) return;
    setProducts(prev => prev.map(pr => {
      if (pr.id !== pid) return pr;
      return { ...pr, orders: pr.orders.map(o => {
        if (o.id !== oid) return o;
        const msgs = o.chat || [];
        return { ...o, chat: [...msgs, { from:"seller", msg:chatMsg.trim(), time: new Date().toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}) }] };
      })};
    }));
    setChatMsg("");
  };

  const addOrder=(pid,buyer)=>{
    setProducts(p=>p.map(pr=>{if(pr.id!==pid)return pr;const adv=Math.round(pr.price/2);speak(`Naya order. Pahle ${adv} rupaye lo.`);return{...pr,orders:[{id:Date.now(),buyer,advance:adv,status:"pending",date:daysAgo(0),chat:[]},...pr.orders]};}));
    setToast({msg:"Order add hua ✓",type:"ok"});
  };
 const advOrder = (pid, oid) => {
  setProducts((p) =>
    p.map((pr) => {
      if (pr.id !== pid) return pr;

      return {
        ...pr,
        orders: pr.orders.map((o) => {
          if (o.id !== oid) return o;

          speak(
            `Advance mila. Speed Post karo. Baaki ${pr.price - o.advance} rupaye lo.`
          );

          return {
            ...o,
            status: "advance_paid",
          };
        }),
      };
    })
  );
};
  const complOrder=(pid,oid)=>{ setProducts(p=>p.map(pr=>{if(pr.id!==pid)return pr;return{...pr,orders:pr.orders.map(o=>o.id!==oid?o:{...o,status:"complete"})};}));speak("Order poora hua. Badhaai!");setToast({msg:"Poora hua 🎉",type:"ok"}); };

  // Chat screen
  if (chatScreen) {
    const cp = products.find(p=>p.id===chatScreen.pid);
    const co = cp?.orders.find(o=>o.id===chatScreen.oid);
    const msgs = co?.chat || [];
    return (
      <div style={{ display:"flex", flexDirection:"column", height:"100vh", maxWidth:420, margin:"0 auto" }}>
        <div style={{ background:C.purple, padding:"16px 18px 12px", display:"flex", alignItems:"center", gap:12, flexShrink:0 }}>
          <button onClick={()=>setChatScreen(null)} style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:8, color:C.white, padding:"6px 12px", fontSize:13, cursor:"pointer" }}>{"<"}</button>
          <div>
            <div style={{ color:C.white, fontSize:15, fontWeight:800 }}>Chat — {co?.buyer || "Buyer"}</div>
            <div style={{ color:"rgba(255,255,255,0.5)", fontSize:10 }}>{cp?.name}</div>
          </div>
          <div style={{ marginLeft:"auto", fontSize:12, color:"rgba(255,255,255,0.5)" }}>📞 {cp?.contact}</div>
        </div>
        {/* Messages */}
        <div style={{ flex:1, overflowY:"auto", padding:"14px 14px", background:C.bg }}>
          {msgs.length === 0 && (
            <div style={{ textAlign:"center", padding:"30px 20px", color:C.muted }}>
              <div style={{ fontSize:36, marginBottom:10 }}>💬</div>
              <div style={{ fontSize:13 }}>Abhi koi message nahi. Buyer ke sawaalon ka intezaar karein.</div>
            </div>
          )}
          {msgs.map((m,i) => (
            <div key={i} style={{ display:"flex", justifyContent:m.from==="seller"?"flex-end":"flex-start", marginBottom:10 }}>
              <div style={{ maxWidth:"78%", background:m.from==="seller"?C.purple:C.white, borderRadius:m.from==="seller"?"14px 14px 4px 14px":"14px 14px 14px 4px", padding:"10px 13px", boxShadow:"0 1px 4px rgba(0,0,0,0.08)" }}>
                <div style={{ fontSize:13, color:m.from==="seller"?C.white:C.charcoal, lineHeight:1.5 }}>{m.msg}</div>
                <div style={{ fontSize:9.5, color:m.from==="seller"?"rgba(255,255,255,0.5)":C.muted, marginTop:4, textAlign:"right" }}>{m.time}</div>
              </div>
            </div>
          ))}
        </div>
        {/* Input */}
        <div style={{ background:C.card, padding:"12px 14px", borderTop:`1px solid ${C.border}`, display:"flex", gap:8, flexShrink:0 }}>
          <input style={{ ...ss.input, flex:1, marginBottom:0 }} placeholder="Message likhein..." value={chatMsg} onChange={e=>setChatMsg(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&sendChatMsg(chatScreen.pid,chatScreen.oid)}/>
          <button onClick={()=>sendChatMsg(chatScreen.pid,chatScreen.oid)}
            style={{ background:C.purple, border:"none", borderRadius:10, padding:"0 16px", color:C.white, fontSize:20, cursor:"pointer" }}>→</button>
        </div>
      </div>
    );
  }

  const pendingAll = products.reduce((s,p)=>s+p.orders.filter(o=>o.status!=="complete").length,0);

  return (
    <div>
      <div style={{ background:C.purple, padding:"16px 18px 12px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div><div style={{ color:C.white, fontSize:19, fontWeight:800 }}>{screen==="home"?"Haath ka Kaam":screen==="add"?"Cheez List Karein":P?.name||"Saman"}</div><div style={{ color:"rgba(255,255,255,0.5)", fontSize:10, marginTop:1 }}>हाथ का काम • Aapki dukaan</div></div>
        {screen==="product"&&<button style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:8, color:C.white, padding:"5px 12px", fontSize:12, cursor:"pointer" }} onClick={()=>{setScreen("home");setShowAddOrder(false);}}>{"<"} Wapas</button>}
      </div>

      {screen==="home"&&(
        <div style={{ padding:"14px 14px 90px" }}>
          <div style={{ background:C.purple, borderRadius:14, padding:"18px", marginBottom:12, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", right:14, top:12 }}><SpeakerBtn text={`Aapki ${products.length} cheezein hain. ${pendingAll} order baki.`} light/></div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.55)", textTransform:"uppercase", letterSpacing:1, marginBottom:6 }}>Aapki Dukaan</div>
            <div style={{ display:"flex", gap:24 }}>
              <div><div style={{ fontSize:34, fontWeight:900, color:C.white, lineHeight:1 }}>{products.length}</div><div style={{ fontSize:10.5, color:"rgba(255,255,255,0.5)", marginTop:3 }}>Cheezein</div></div>
              <div><div style={{ fontSize:34, fontWeight:900, color:pendingAll>0?"#FCD34D":C.white, lineHeight:1 }}>{pendingAll}</div><div style={{ fontSize:10.5, color:"rgba(255,255,255,0.5)", marginTop:3 }}>Orders baki</div></div>
            </div>
          </div>
          {products.map(p=>{
            const pend=p.orders.filter(o=>o.status!=="complete").length;
            const unread=p.orders.reduce((s,o)=>(o.chat||[]).filter(m=>m.from==="buyer").length+s,0);
            return(
              <div key={p.id} style={{ ...ss.card, cursor:"pointer" }} onClick={()=>{setSelected(p);setScreen("product");setShowAddOrder(false);}}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:15, fontWeight:800, color:C.charcoal }}>{p.name}</div>
                    <div style={{ fontSize:20, fontWeight:900, color:C.purple, marginTop:3 }}>₹{p.price.toLocaleString("en-IN")}</div>
                  </div>
                  {unread>0&&<div style={{ background:C.red, color:C.white, fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:20 }}>💬 {unread}</div>}
                  <span style={{ fontSize:17, color:C.border, marginLeft:6 }}>{">"}</span>
                </div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:5, marginTop:9 }}>
                  <span style={{ background:C.purpleLight, color:C.purple, fontSize:10, fontWeight:600, padding:"2px 9px", borderRadius:20 }}>🕐 {p.daysToMake} din</span>
                  {(p.delivery==="pickup"||p.delivery==="both")&&<span style={{ background:C.greenLight, color:C.green, fontSize:10, fontWeight:600, padding:"2px 9px", borderRadius:20 }}>✋ Khud aao</span>}
                  {(p.delivery==="speedpost"||p.delivery==="both")&&<span style={{ background:C.blueLight, color:C.blue, fontSize:10, fontWeight:600, padding:"2px 9px", borderRadius:20 }}>📮 Speed Post</span>}
                  {p.contact&&<span style={{ background:C.greenLight, color:C.green, fontSize:10, fontWeight:600, padding:"2px 9px", borderRadius:20 }}>📞 {p.contact}</span>}
                </div>
                {pend>0&&<div style={{ marginTop:9, background:C.goldLight, border:`1px solid #FCD34D`, borderRadius:8, padding:"7px 11px", fontSize:11.5, color:C.gold, fontWeight:600 }}>⏳ {pend} order baki</div>}
              </div>
            );
          })}
          {products.length===0&&<div style={{ ...ss.card, textAlign:"center", padding:"36px 20px" }}><div style={{ fontSize:44, marginBottom:10 }}>🧺</div><div style={{ fontSize:13, color:C.muted }}>Koi cheez list nahi — neeche + dabayein</div></div>}
        </div>
      )}

      {screen==="add"&&(
        <div style={{ padding:"20px 14px 90px" }}>
          {[
            { f:"name", lbl:"Cheez ka naam", ph:"Uuni shawl, Mitti ka ghada...", voicePrompt:"Cheez ka naam bolein." },
          ].map(({f,lbl,ph,voicePrompt}) => (
            <div key={f} style={ss.card}>
              <label style={ss.label}>{lbl}</label>
              <input style={{ ...ss.input, marginBottom:9 }} placeholder={ph} value={form[f]} onChange={e=>setForm(ff=>({...ff,[f]:e.target.value}))}/>
              <VoiceBtn listening={listening} onPress={()=>{ if(listening){stop();return;} speak(voicePrompt); listen(t=>{setForm(ff=>({...ff,[f]:t}));speak(`${t}.`);}); }} label="Bolke batayein" activeLabel="Sun raha hoon..."/>
            </div>
          ))}
          <div style={ss.card}>
            <label style={ss.label}>Daam (₹)</label>
            <div style={{ background:C.bg, border:`1.5px solid ${C.border}`, borderRadius:10, padding:"10px 13px", display:"flex", alignItems:"center", gap:8, marginBottom:9 }}>
              <span style={{ fontSize:20, fontWeight:800, color:C.muted }}>₹</span>
              <input style={{ flex:1, border:"none", background:"transparent", fontSize:28, fontWeight:900, color:C.charcoal, outline:"none", fontFamily:"inherit" }} type="number" inputMode="numeric" placeholder="0" value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value}))}/>
            </div>
            <VoiceBtn listening={listening} onPress={()=>{ if(listening){stop();return;} speak("Kitne rupaye mein bechna hai?"); listen(t=>{const n=t.match(/\d+/);if(n){setForm(f=>({...f,price:n[0]}));speak(`${n[0]} rupaye.`);}});}} label="Daam bolke batayein" activeLabel="Sun raha hoon..."/>
          </div>
          <div style={ss.card}>
            <label style={ss.label}>Banane mein kitne din?</label>
            <div style={{ background:C.bg, border:`1.5px solid ${C.border}`, borderRadius:10, padding:"10px 13px", display:"flex", alignItems:"center", gap:8, marginBottom:7 }}>
              <input style={{ flex:1, border:"none", background:"transparent", fontSize:28, fontWeight:900, color:C.charcoal, outline:"none", fontFamily:"inherit" }} type="number" inputMode="numeric" placeholder="0" value={form.daysToMake} onChange={e=>setForm(f=>({...f,daysToMake:e.target.value}))}/>
              <span style={{ fontSize:14, color:C.muted, fontWeight:600 }}>din</span>
            </div>
            <VoiceBtn listening={listening} onPress={()=>{ if(listening){stop();return;} speak("Kitne din mein banega?"); listen(t=>{const n=t.match(/\d+/);if(n){setForm(f=>({...f,daysToMake:n[0]}));speak(`${n[0]} din.`);}});}} label="Din bolke batayein" activeLabel="Sun raha hoon..."/>
          </div>
          <div style={ss.card}>
            <label style={ss.label}>Sampark Number (Contact)</label>
            <div style={{ position:"relative" }}>
              <div style={{ position:"absolute", left:13, top:"50%", transform:"translateY(-50%)", fontSize:13, color:C.muted, fontWeight:600 }}>+91</div>
              <input style={{ ...ss.input, paddingLeft:42 }} type="tel" placeholder="Buyer aapko call kar sake" maxLength={10} value={form.contact} onChange={e=>setForm(f=>({...f,contact:e.target.value.replace(/\D/,"")}))}/>
            </div>
            <div style={{ fontSize:11, color:C.muted, marginTop:6 }}>Yeh number listing mein dikhega — buyer direct contact kar sakta hai</div>
          </div>
          <div style={ss.card}>
            <label style={ss.label}>Delivery</label>
            <div style={{ display:"flex", flexDirection:"column", gap:7, marginBottom:10 }}>
              {[{val:"pickup",icon:"✋",lbl:"Sirf khud aao"},{val:"speedpost",icon:"📮",lbl:"Sirf Speed Post"},{val:"both",icon:"✅",lbl:"Dono chalega"}].map(({val,icon,lbl})=>(
                <button key={val} onClick={()=>setForm(f=>({...f,delivery:val}))} style={{ background:form.delivery===val?C.purpleLight:C.bg, border:`2px solid ${form.delivery===val?C.purple:C.border}`, borderRadius:10, padding:"12px 14px", cursor:"pointer", display:"flex", alignItems:"center", gap:10, fontFamily:"inherit", textAlign:"left" }}>
                  <span style={{ fontSize:19 }}>{icon}</span><div style={{ fontSize:13, fontWeight:700, color:form.delivery===val?C.purple:C.charcoal }}>{lbl}</div>
                </button>
              ))}
            </div>
            <div style={{ background:C.goldLight, border:`1px solid #FCD34D`, borderRadius:8, padding:"9px 11px", fontSize:11.5, color:C.gold }}>🚫 Courier delivery nahi hai — yeh buyer ko dikhega</div>
          </div>
          {(form.delivery==="speedpost"||form.delivery==="both")&&(
            <div style={ss.card}>
              <label style={ss.label}>Speed Post kharcha (₹)</label>
              <div style={{ background:C.bg, border:`1.5px solid ${C.border}`, borderRadius:10, padding:"10px 13px", display:"flex", alignItems:"center", gap:8 }}>
                <span style={{ fontSize:18, fontWeight:800, color:C.muted }}>₹</span>
                <input style={{ flex:1, border:"none", background:"transparent", fontSize:24, fontWeight:800, color:C.charcoal, outline:"none", fontFamily:"inherit" }} type="number" inputMode="numeric" placeholder="80" value={form.speedpostCost} onChange={e=>setForm(f=>({...f,speedpostCost:e.target.value}))}/>
              </div>
            </div>
          )}
          {form.price&&<div style={{ ...ss.card, background:C.greenLight, border:`1px solid ${C.green}`, marginTop:0 }}>
            <div style={{ fontSize:11.5, fontWeight:700, color:C.green, marginBottom:9 }}>💰 Paisa kaise milega</div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:7 }}><div><div style={{ fontSize:12.5, fontWeight:600 }}>Advance</div></div><div style={{ fontSize:19, fontWeight:900, color:C.green }}>₹{Math.round(parseInt(form.price||0)/2)}</div></div>
            <div style={{ height:1, background:C.border, marginBottom:7 }}/>
            <div style={{ display:"flex", justifyContent:"space-between" }}><div><div style={{ fontSize:12.5, fontWeight:600 }}>Baaki</div></div><div style={{ fontSize:19, fontWeight:900, color:C.saffron }}>₹{parseInt(form.price||0)-Math.round(parseInt(form.price||0)/2)}</div></div>
          </div>}
          <button style={ss.primaryBtn(C.purple)} onClick={saveProduct}>✓ Cheez List Karein</button>
          <div style={{ height:10 }}/><button style={ss.secondaryBtn} onClick={()=>setScreen("home")}>{"<"} Wapas</button>
        </div>
      )}

      {screen==="product"&&P&&(
        <div style={{ padding:"20px 14px 90px" }}>
          <div style={{ background:C.purple, borderRadius:14, padding:"20px", marginBottom:14, position:"relative" }}>
            <div style={{ position:"absolute", right:14, top:14 }}><SpeakerBtn text={`${P.name}. Daam ${P.price} rupaye. ${P.daysToMake} din mein taiyar. Contact: ${P.contact||"nahi diya"}.`} light/></div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.5)", marginBottom:3 }}>Aapka saman</div>
            <div style={{ fontSize:21, fontWeight:900, color:C.white }}>{P.name}</div>
            <div style={{ fontSize:36, fontWeight:900, color:C.white, letterSpacing:-1, marginTop:3 }}>₹{P.price.toLocaleString("en-IN")}</div>
            {P.contact&&<div style={{ fontSize:12, color:"rgba(255,255,255,0.6)", marginTop:6 }}>📞 +91 {P.contact}</div>}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:12 }}>
            {[{v:`${P.daysToMake} din`,l:"Banana ka waqt",c:C.purple},{v:`₹${Math.round(P.price/2)}`,l:"Advance",c:C.green},{v:`₹${P.price-Math.round(P.price/2)}`,l:"Baaki",c:C.saffron}].map(({v,l,c})=>(
              <div key={l} style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:"12px 8px", textAlign:"center" }}><div style={{ fontSize:17, fontWeight:900, color:c }}>{v}</div><div style={{ fontSize:9.5, color:C.muted, marginTop:2 }}>{l}</div></div>
            ))}
          </div>

          <div style={{ fontSize:13, fontWeight:700, color:C.charcoal, marginBottom:9 }}>Orders ({P.orders.length})</div>
          {P.orders.map(o=>{
            const unreadMsgs = (o.chat||[]).filter(m=>m.from==="buyer").length;
            return(
              <div key={o.id} style={ss.card}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:9 }}>
                  <div><div style={{ fontSize:14, fontWeight:700 }}>{o.buyer}</div><div style={{ fontSize:10.5, color:C.muted, marginTop:1 }}>{dayLabel(o.date)}</div></div>
                  <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                    <button onClick={()=>setChatScreen({pid:P.id,oid:o.id})} style={{ background:unreadMsgs>0?C.purple:C.bg, border:`1px solid ${unreadMsgs>0?C.purple:C.border}`, borderRadius:8, padding:"5px 10px", fontSize:12, color:unreadMsgs>0?C.white:C.muted, cursor:"pointer", fontFamily:"inherit" }}>
                      💬 Chat{unreadMsgs>0?` (${unreadMsgs})`:""}
                    </button>
                    <span style={{ background:o.status==="complete"?C.greenLight:C.goldLight, color:o.status==="complete"?C.green:C.gold, fontSize:10, fontWeight:700, padding:"2px 9px", borderRadius:20 }}>
                      {o.status==="pending"?"Advance baki":o.status==="advance_paid"?"Bhejo":"Poora hua"}
                    </span>
                  </div>
                </div>
                {o.status==="pending"&&<><div style={{ background:C.goldLight, border:`1px solid #FCD34D`, borderRadius:8, padding:"9px 11px", fontSize:12.5, color:C.gold, fontWeight:600, marginBottom:9 }}>💰 Pahle ₹{o.advance} advance lo</div><button style={ss.primaryBtn(C.gold)} onClick={()=>advOrder(P.id,o.id)}>✓ Advance Mila — ₹{o.advance}</button></>}
                {o.status==="advance_paid"&&<><div style={{ background:C.saffronLight, border:`1px solid #FBCFAA`, borderRadius:8, padding:"9px 11px", fontSize:12.5, color:C.saffron, fontWeight:600, marginBottom:9 }}>📮 Ab Speed Post karo — baaki ₹{P.price-o.advance} lo</div><button style={ss.primaryBtn(C.saffron)} onClick={()=>complOrder(P.id,o.id)}>✓ Bheja aur ₹{P.price-o.advance} Mila</button></>}
                {o.status==="complete"&&<div style={{ background:C.greenLight, borderRadius:8, padding:"9px 11px", fontSize:12.5, color:C.green, fontWeight:600 }}>✅ Poora hua — ₹{P.price} kul mila</div>}
              </div>
            );
          })}

          {!showAddOrder
            ?<button style={ss.primaryBtn(C.purple)} onClick={()=>{setShowAddOrder(true);speak("Buyer ka naam bolein.");}}>+ Naya Order</button>
            :<div style={ss.card}>
              <label style={ss.label}>Buyer ka naam / jagah</label>
              <input style={{ ...ss.input, marginBottom:9 }} placeholder="Meena - Jabalpur" value={newBuyer} onChange={e=>setNewBuyer(e.target.value)}/>
              <VoiceBtn listening={listening} onPress={()=>{ if(listening){stop();return;} speak("Buyer ka naam bolein."); listen(t=>{setNewBuyer(t);speak(`${t}.`);});}} label="Naam bolke batayein" activeLabel="Sun raha hoon..."/>
              <div style={{ height:10 }}/>
              <div style={{ background:C.greenLight, borderRadius:8, padding:"10px 12px", fontSize:12, color:C.green, marginBottom:12 }}>💰 Pahle ₹{Math.round(P.price/2)} advance, baad mein ₹{P.price-Math.round(P.price/2)}</div>
              <button style={ss.primaryBtn(C.purple)} onClick={()=>{ if(!newBuyer)return; addOrder(P.id,newBuyer); setNewBuyer(""); setShowAddOrder(false); }}>✓ Order Darj Karein</button>
            </div>}
        </div>
      )}

      <div style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:420, background:C.card, borderTop:`1px solid ${C.border}`, display:"flex", padding:"9px 0 13px", zIndex:50 }}>
        {[{id:"home",icon:"🏠",label:"Dukaan"},{id:"add",icon:"➕",label:"Cheez Jodo"}].map(({id,icon,label})=>(
          <button key={id} onClick={()=>setScreen(id)} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:2, cursor:"pointer", border:"none", background:"transparent" }}>
            <span style={{ fontSize:21 }}>{icon}</span><span style={{ fontSize:9.5, fontWeight:600, color:screen===id?C.purple:C.muted }}>{label}</span>
          </button>
        ))}
      </div>
      {toast&&<Toast msg={toast.msg} type={toast.type}/>}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// UPDATED MainApp — 4 tabs now
// ══════════════════════════════════════════════════════════════════════════
function MainApp({ user, onLogout }) {
  const [tab, setTab] = useState("khata");
  const tabs = [
    { id:"khata",   icon:"📒", label:"Khata",   color:C.green  },
    { id:"job",     icon:"🔍", label:"Kaam",    color:C.blue   },
    { id:"artisan", icon:"🧺", label:"Dukaan",  color:C.purple },
    { id:"mandi",   icon:"🌾", label:"Mandi",   color:C.gold   },
  ];
  return (
    <div style={{ fontFamily:"'Noto Sans','Inter',sans-serif", background:C.bg, minHeight:"100vh", maxWidth:420, margin:"0 auto", position:"relative" }}>
      <div style={{ display:"flex", background:C.charcoal }}>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{ flex:1, padding:"10px 0", border:"none", background:tab===t.id?t.color:"transparent", color:tab===t.id?C.white:"rgba(255,255,255,0.4)", fontSize:10, fontWeight:700, cursor:"pointer", transition:"all 0.2s", fontFamily:"inherit", display:"flex", flexDirection:"column", alignItems:"center", gap:2 }}>
            <span style={{ fontSize:17 }}>{t.icon}</span>
            <span style={{ fontSize:9, letterSpacing:0.2 }}>{t.label}</span>
          </button>
        ))}
      </div>
      {tab==="khata"   && <KaamKhata />}
      {tab==="job"     && <KaamDhundho />}
      {tab==="artisan" && <ArtisanModule />}
      {tab==="mandi"   && <MandiBhav />}
      <div style={{ textAlign:"center", padding:"6px 0 18px", borderTop:`1px solid ${C.border}`, background:C.card }}>
        <span style={{ fontSize:11.5, color:C.muted }}>Namaste, <strong style={{ color:C.charcoal }}>{user?.name}</strong></span>
        <button onClick={onLogout} style={{ background:"none", border:"none", color:C.muted, fontSize:11, marginLeft:10, cursor:"pointer", textDecoration:"underline" }}>Logout</button>
      </div>
    </div>
  );
}


// ══════════════════════════════════════════════════════════════════════════
// ROOT — Splash → Auth → App
// ══════════════════════════════════════════════════════════════════════════
export default function KamaaiRoot() {
  const [phase, setPhase] = useState("splash");
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("kamaai_current_user") || "null"); } catch { return null; }
  });

 const handleSplashDone = () => {
  setPhase("auth");
};

  const handleAuth = (u) => { setUser(u); setPhase("app"); };

  const handleLogout = () => {
    localStorage.removeItem("kamaai_current_user");
    setUser(null);
    setPhase("auth");
  };

  return (
    <div style={{ fontFamily:"'Noto Sans','Inter',sans-serif", maxWidth:420, margin:"0 auto", minHeight:"100vh", position:"relative" }}>
      {phase === "splash" && <SplashScreen onDone={handleSplashDone} />}
      {phase === "auth"   && <AuthScreen onAuth={handleAuth} />}
      {phase === "app"    && <MainApp user={user} onLogout={handleLogout} />}
    </div>
  );
}
