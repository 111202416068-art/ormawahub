import React, { useState, useEffect, useRef } from "react";
import { Home, Ticket, MessageCircle, Bookmark, Shield, Search, X, Upload, Copy, Check, LayoutDashboard, Users, Calendar, Send, Trash2, Pencil, Download, Sparkles, ArrowRight, Award, MapPin, Eye, EyeOff, User, KeyRound, Image as ImageIcon } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
const BASE_URL = API.replace(/\/api\/?$/, "");

const CSS = `@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700;800&family=JetBrains+Mono:wght@500;700&display=swap');
@keyframes floatSlow{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-14px) scale(1.04)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes pulseRing{0%{box-shadow:0 0 0 0 rgba(24,86,255,.65)}70%{box-shadow:0 0 0 14px rgba(24,86,255,0)}100%{box-shadow:0 0 0 0 rgba(24,86,255,0)}}
@keyframes shimmer{0%{transform:translateX(-120%)}60%,100%{transform:translateX(140%)}}
.app{font-family:'Plus Jakarta Sans',sans-serif;color:#E6EAF5;min-height:100vh;position:relative;overflow-x:hidden;background:#070B19}
.bg-mesh{position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(at 12% 10%,rgba(24,86,255,.45),transparent 45%),radial-gradient(at 88% 22%,rgba(99,102,241,.38),transparent 45%),radial-gradient(at 52% 92%,rgba(245,158,11,.22),transparent 48%)}
.bg-grid{position:fixed;inset:0;z-index:0;pointer-events:none;background-image:radial-gradient(rgba(255,255,255,.08) 1px,transparent 1px);background-size:28px 28px;mask-image:radial-gradient(ellipse at center,black 40%,transparent 85%)}
.orb{position:fixed;border-radius:9999px;filter:blur(75px);pointer-events:none;z-index:0;animation:floatSlow 9s ease-in-out infinite}
.orb-1{width:340px;height:340px;background:rgba(24,86,255,.32);top:-60px;left:-60px}
.orb-2{width:300px;height:300px;background:rgba(139,92,246,.28);bottom:8%;right:-40px;animation-delay:-4s}
.content-layer{position:relative;z-index:1}
.mono{font-family:'JetBrains Mono',monospace;font-variant-numeric:tabular-nums}
.glass{background:rgba(255,255,255,.065);backdrop-filter:blur(32px) saturate(155%);-webkit-backdrop-filter:blur(32px) saturate(155%);border:1px solid rgba(255,255,255,.15);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 14px 36px rgba(0,0,0,.32);border-radius:1.15rem}
.card-hover{transition:transform .25s cubic-bezier(.22,1,.36,1),border-color .25s,box-shadow .25s,background .25s}
.card-hover:hover{transform:translateY(-4px);border-color:rgba(143,176,255,.45);background:rgba(255,255,255,.095);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 20px 40px rgba(10,25,70,.45)}
.anim-up{animation:fadeUp .5s cubic-bezier(.22,1,.36,1) both}
.d-1{animation-delay:.06s}.d-2{animation-delay:.12s}.d-3{animation-delay:.18s}.d-4{animation-delay:.24s}
.dark{background:rgba(10,15,34,.86);backdrop-filter:blur(24px);color:#fff}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:0 16px;border-radius:12px;font-weight:700;font-size:14px;cursor:pointer;transition:transform .15s,background .2s,border-color .2s,box-shadow .2s;background:transparent;color:#E6EAF5;border:1px solid transparent}
.btn:hover{transform:translateY(-1px)}.btn:active{transform:scale(.97)}.btn:disabled{opacity:.45;cursor:not-allowed;transform:none}
.pri{background:linear-gradient(135deg,#1856FF,#3B6BFF)!important;color:#fff!important;border-color:rgba(143,176,255,.4)!important;box-shadow:0 6px 20px rgba(24,86,255,.35)}.pri:hover{background:linear-gradient(135deg,#2563EB,#4F7CFF)!important;box-shadow:0 8px 26px rgba(24,86,255,.5)}
.sec{background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.2)!important;color:#fff!important}.sec:hover{background:rgba(255,255,255,.16)!important;border-color:rgba(255,255,255,.34)!important}
.ghost:hover{background:rgba(255,255,255,.09)}
.pulse-ai{animation:pulseRing 2.6s infinite}
.in{width:100%;min-height:44px;padding:8px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07);color:#fff;transition:border-color .2s,background .2s}
.in:focus{border-color:#8FB0FF;background:rgba(255,255,255,.11);outline:none}
.in::placeholder,.app input::placeholder{color:#A9B4CE}.app option{color:#0F172A}
.app :focus-visible{outline:2px solid #8FB0FF;outline-offset:2px}
.app .search-box input:focus-visible{outline:none}
.app .search-box:focus-within{border-color:#8FB0FF;box-shadow:0 0 0 2px rgba(143,176,255,.35)}
.shine{position:relative;overflow:hidden}.shine:after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.18) 50%,transparent 65%);animation:shimmer 5s infinite;pointer-events:none}
.app .text-gray-500,.app .text-gray-600{color:#A9B4CE}
.app .bg-white:not(svg){background:rgba(255,255,255,.12)}
.app .bg-blue-50{background:rgba(24,86,255,.28)}
.app .bg-gray-200{background:rgba(255,255,255,.14)}
@media(prefers-reduced-motion:reduce){.app *{animation:none!important;transition:none!important}}`;

const H = "Himpunan", B = "BEM Fakultas", S = "UKM Seni & Olahraga", R = "UKM Penalaran & Riset";
const rp = (n) => (n ? "Rp" + Number(n).toLocaleString("id-ID") : "Gratis");
const sisa = (e) => e.kuota - e.terisi;
const statusKuota = (e) => (sisa(e) <= 0 ? ["Ditutup", "#EA2143"] : sisa(e) / e.kuota <= 0.15 ? ["Hampir penuh", "#E89558"] : ["Dibuka", "#07CA6B"]);

async function api(path, opts = {}) {
  const token = localStorage.getItem("ormawa_token");
  const isForm = opts.body instanceof FormData;
  const headers = { ...(isForm ? {} : { "Content-Type": "application/json" }), ...(token ? { Authorization: "Bearer " + token } : {}), ...(opts.headers || {}) };
  const res = await fetch(API + path, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Terjadi kesalahan server");
  return data;
}

const mapEvent = (e) => ({
  id: e.id_event,
  id_ormawa: e.id_ormawa,
  judul: e.nama_event,
  org: e.ormawa?.nama_ormawa || "Ormawa",
  kat: e.ormawa?.kategori || "Himpunan",
  tgl: e.tanggal_event,
  lokasi: e.waktu_lokasi,
  biaya: e.biaya,
  kuota: e.kuota,
  terisi: e._count?.pendaftaran ?? 0,
  skp: e.poin_skp || 2,
  syarat: e.ketentuan_sertifikat || "Mahasiswa aktif",
  desk: e.deskripsi,
  poster: e.poster ? BASE_URL + e.poster : null
});

const mapReg = (r) => ({
  id: r.id_pendaftaran,
  kode: r.kode_eticket,
  eventId: r.id_event,
  eventTitle: r.event?.nama_event || "-",
  eventTgl: r.event?.tanggal_event || "-",
  eventLokasi: r.event?.waktu_lokasi || "-",
  eventSkp: r.event?.poin_skp || 0,
  nama: r.mahasiswa?.nama_mahasiswa || "-",
  nim: r.mahasiswa?.nim || "-",
  prodi: r.mahasiswa?.program_studi || "-",
  angkatan: r.mahasiswa?.angkatan || "-",
  email: r.mahasiswa?.email || "-",
  wa: r.mahasiswa?.no_telepon || "-",
  status: r.status_pendaftaran,
  bukti: r.bukti_pembayaran ? { name: r.bukti_pembayaran.split("/").pop(), url: BASE_URL + r.bukti_pembayaran } : null
});

const Badge = ({ c, children }) => <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: c + "22", border: `1px solid ${c}` }}><span className="w-2 h-2 rounded-full" style={{ background: c }} />{children}</span>;
const Bar = ({ e }) => <div><div className="flex justify-between text-xs mb-1.5"><span>Sisa kuota</span><span className="mono">{Math.max(0, sisa(e))}/{e.kuota}</span></div><div className="h-2 rounded-full bg-gray-200 overflow-hidden"><div className="h-full rounded-full" style={{ width: Math.min(100, (e.terisi / Math.max(1, e.kuota)) * 100) + "%", background: statusKuota(e)[1], transition: "width .6s cubic-bezier(.22,1,.36,1)" }} /></div></div>;
const Empty = ({ title, text, label, onClick }) => <div className="glass p-8 text-center anim-up"><p className="font-bold">{title}</p><p className="text-sm text-gray-600 mb-4">{text}</p>{label && <button className="btn pri" onClick={onClick}>{label}</button>}</div>;

const Field = ({ label, error, type, ...p }) => {
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <label className="block text-sm font-bold">
      {label}
      <div className="relative mt-1.5">
        <input className={"in font-normal" + (isPw ? " pr-11" : "")} type={isPw ? (show ? "text" : "password") : type} aria-invalid={!!error} {...p} />
        {isPw && (
          <button type="button" aria-label={show ? "Sembunyikan sandi" : "Lihat sandi"} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white p-1">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <span className="text-xs font-normal block mt-1" style={{ color: "#FF8FA3" }}>{error}</span>}
    </label>
  );
};

function QR({ code }) {
  let h = 7;
  for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const finder = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  const cells = [];
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    h = (h * 1103515245 + 12345) >>> 0;
    if (!finder(x, y) && (h >> 16) & 1) cells.push(<rect key={x + "-" + y} x={x} y={y} width="1" height="1" />);
  }
  return <svg viewBox="-1 -1 23 23" className="w-32 h-32 bg-white rounded-xl p-1 shadow-lg" role="img" aria-label={"QR simulasi " + code}>{cells}{[[0, 0], [14, 0], [0, 14]].map(([x, y]) => <g key={x + "" + y}><rect x={x + .5} y={y + .5} width="6" height="6" fill="none" stroke="#0F172A" /><rect x={x + 2} y={y + 2} width="3" height="3" /></g>)}</svg>;
}

function save(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Chat({ msgs, ask, forward, ctx, clearCtx, typing }) {
  const [t, setT] = useState("");
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [msgs, typing]);
  const send = (v) => { if (v.trim() && !typing) { ask(v.trim()); setT(""); } };
  return <div className="flex flex-col h-full gap-3">
    {ctx && <div className="flex justify-between items-center text-xs p-2.5 rounded-xl bg-blue-50"><span>Membahas: <b>{ctx.judul}</b></span><button aria-label="Hapus konteks acara" onClick={clearCtx}><X size={16} /></button></div>}
    <div className="flex-1 overflow-y-auto space-y-2.5 pr-1" aria-live="polite">
      {msgs.map((m, i) => m.fallback ? <div key={i} className="glass p-3.5 text-sm anim-up"><p className="font-bold">Informasi belum tersedia di Knowledge Base</p><button className="btn sec mt-2" disabled={m.sent} onClick={() => forward(i)}>{m.sent ? "Sudah diteruskan ke PostgreSQL" : "Teruskan ke Admin Humas"}</button></div>
        : <div key={i} className={"flex anim-up " + (m.me ? "justify-end" : "")}><p className={"text-sm px-3.5 py-2.5 rounded-2xl leading-relaxed " + (m.me ? "pri" : "bg-white")} style={{ maxWidth: "85%" }}>{m.text}</p></div>)}
      {typing && <p className="text-sm text-gray-500 animate-pulse">Asisten sedang mengetik…</p>}
      <div ref={end} />
    </div>
    <div className="flex gap-2 overflow-x-auto pb-1">{(ctx ? ["Berapa biaya?", "Sisa kuota?", "Jadwal dan lokasi?", "Sertifikat & SKP?"] : ["Cara mendaftar?", "Sertifikat dan SKP?"]).map((q) => <button key={q} className="btn sec whitespace-nowrap text-xs" onClick={() => send(q)}>{q}</button>)}</div>
    <div className="flex gap-2"><input className="in" aria-label="Pertanyaan" placeholder="Tulis pertanyaan…" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(t)} /><button className="btn pri" aria-label="Kirim" onClick={() => send(t)}><Send size={16} /></button></div>
  </div>;
}

export default function App() {
  const [events, setEvents] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [myRegs, setMyRegs] = useState([]);
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ormawa_user") || "null"); } catch { return null; }
  });

  const [next, setNext] = useState(null);
  const [page, setPage] = useState(() => (user?.role === "admin" ? "admin" : "landing"));
  const [tab, setTab] = useState("dash");
  const [sel, setSel] = useState(null);
  const [kode, setKode] = useState(null);
  const [saved, setSaved] = useState([]);
  const [q, setQ] = useState(""), [kat, setKat] = useState("Semua"), [onlySaved, setOnlySaved] = useState(false), [loading, setLoading] = useState(true);
  const [msgs, setMsgs] = useState([{ text: "Halo! Tanyakan apa saja soal kegiatan Ormawa & UKM." }]);
  const [typing, setTyping] = useState(false), [ctx, setCtx] = useState(null), [float, setFloat] = useState(false), [toast, setToast] = useState("");

  const loadPublic = async () => {
    try {
      const [evData, orgData] = await Promise.all([api("/events"), api("/ormawa")]);
      const mapped = evData.map(mapEvent);
      setEvents(mapped);
      if (mapped.length && !sel) setSel(mapped[0].id);
      setOrgs(orgData.map((o) => ({ id: o.id_ormawa, nama: o.nama_ormawa, kat: o.kategori })));
    } catch (e) {
      setToast("Gagal memuat data server: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const loadMyTickets = async () => {
    if (user?.role !== "mhs") return setMyRegs([]);
    try {
      const data = await api("/tiket-saya");
      setMyRegs(data.map(mapReg));
    } catch {}
  };

  useEffect(() => { loadPublic(); }, []);
  useEffect(() => { loadMyTickets(); }, [user]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 3500); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { const f = (e) => e.key === "Escape" && setFloat(false); window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, []);

  const event = events.find((e) => e.id === sel) || events[0];
  const ctxEvent = events.find((e) => e.id === ctx);

  const go = (p, u = user) => {
    const need = p === "admin" ? "admin" : ["tiket", "daftar", "bayar", "akun"].includes(p) ? "mhs" : null;
    const blocked = need && u?.role !== need;
    if (blocked) setNext(p); else if (p === "login") setNext(null);
    setPage(blocked ? (need === "admin" ? "portal" : "login") : p); setFloat(false); window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const login = (token, u) => {
    localStorage.setItem("ormawa_token", token);
    localStorage.setItem("ormawa_user", JSON.stringify(u));
    setUser(u);
    setTab("dash");
    go(u.role === "admin" ? "admin" : next && next !== "admin" ? next : "home", u);
    setNext(null);
    setToast("Berhasil masuk sebagai " + u.nama);
  };

  const updateUserState = (u) => {
    localStorage.setItem("ormawa_user", JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("ormawa_token");
    localStorage.removeItem("ormawa_user");
    setUser(null); setNext(null); setKode(null); setCtx(null); setMyRegs([]);
    setMsgs((m) => m.slice(0, 1));
    go("landing", null);
    setToast("Kamu sudah keluar");
  };

  const who = user && (
    <div className="flex items-center gap-3">
      <span className="text-xs text-right leading-tight">
        <b className="block">{user.nama}</b>
        <span className="mono text-gray-500">
          {user.super ? "Semua data" : user.role === "admin" ? user.org : user.nim}
        </span>
      </span>
    </div>
  );

  const ask = async (text) => {
    setMsgs((m) => [...m, { me: true, text }]); setTyping(true);
    try {
      if (ctxEvent) {
        const low = text.toLowerCase();
        if (low.includes("biaya") || low.includes("harga")) { setMsgs((m) => [...m, { text: `Biaya ${ctxEvent.judul}: ${rp(ctxEvent.biaya)}.` }]); return; }
        if (low.includes("kuota") || low.includes("sisa")) { setMsgs((m) => [...m, { text: `Sisa kuota ${Math.max(0, sisa(ctxEvent))} dari ${ctxEvent.kuota}.` }]); return; }
        if (low.includes("jadwal") || low.includes("lokasi") || low.includes("tanggal")) { setMsgs((m) => [...m, { text: `${ctxEvent.tgl} di ${ctxEvent.lokasi}.` }]); return; }
        if (low.includes("skp") || low.includes("sertifikat")) { setMsgs((m) => [...m, { text: `Benefit: ${ctxEvent.skp} SKP. ${ctxEvent.syarat}` }]); return; }
      }
      const res = await api("/chatbot/ask", { method: "POST", body: JSON.stringify({ question: text }) });
      if (res.found) {
        setMsgs((m) => [...m, { text: res.answer }]);
      } else {
        setMsgs((m) => [...m, { fallback: true, q: (ctxEvent ? `[${ctxEvent.judul}] ` : "") + text }]);
      }
    } catch (e) {
      setMsgs((m) => [...m, { text: "Gagal menghubungi AI server: " + e.message }]);
    } finally {
      setTyping(false);
    }
  };

  const forward = async (i) => {
    try {
      await api("/chatbot/forward", { method: "POST", body: JSON.stringify({ pertanyaan: msgs[i].q }) });
      setMsgs((m) => m.map((v, j) => (j === i ? { ...v, sent: true } : v)));
      setToast("Pertanyaan disimpan ke database untuk Admin Humas");
    } catch (e) {
      setToast("Gagal meneruskan: " + e.message);
    }
  };

  const chat = <Chat msgs={msgs} ask={ask} forward={forward} typing={typing} ctx={ctxEvent} clearCtx={() => setCtx(null)} />;

  const registerEvent = async (data) => {
    try {
      const fd = new FormData();
      fd.append("id_event", event.id);
      fd.append("nama", data.nama);
      fd.append("prodi", data.prodi);
      fd.append("angkatan", data.angkatan);
      fd.append("wa", data.wa);
      const created = await api("/pendaftaran", { method: "POST", body: fd });
      updateUserState({ ...user, nama: data.nama, prodi: data.prodi, angkatan: data.angkatan, wa: data.wa });
      await Promise.all([loadPublic(), loadMyTickets()]);
      setKode(created.kode_eticket);
      go(event.biaya ? "bayar" : "tiket");
      setToast(event.biaya ? "Data tersimpan di PostgreSQL, lanjutkan pembayaran" : "E-Ticket terbit!");
      return "";
    } catch (e) {
      return e.message;
    }
  };

  const list = events.filter((e) => (kat === "Semua" || e.kat === kat || e.org === kat) && (!onlySaved || saved.includes(e.id)) && (e.judul + e.org).toLowerCase().includes(q.toLowerCase()));
  const nav = [
    ["home", "Beranda", Home],
    ...(user?.role === "mhs" ? [["tiket", "Tiket", Ticket], ["akun", "Akun", User]] : []),
  ];

  return <div className="app"><style>{CSS}</style>
    <div className="bg-mesh" /><div className="bg-grid" /><div className="orb orb-1" /><div className="orb orb-2" />
    <div className="content-layer">
      {page === "admin" && user?.role === "admin" ? <Admin {...{ events, orgs, reloadPublic: loadPublic, tab, setTab, setToast, who, user, logout }} sup={!!user.super} start={user.org} exit={() => go("home")} /> : <>
        <header className="sticky top-0 z-20 px-4 pt-4 pb-2"><nav className="glass max-w-6xl mx-auto px-3 py-2 flex flex-wrap items-center justify-end gap-2">
          <button className="btn ghost mr-auto font-extrabold tracking-tight" onClick={() => go("landing")}>
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
            ORMAWA<span className="text-blue-400">HUB</span>
          </button>
          {nav.map(([id, label, I]) => <button key={id} className={"btn " + (page === id ? "pri" : "ghost")} aria-current={page === id ? "page" : undefined} onClick={() => go(id)}><I size={16} /><span className="hidden sm:inline">{label}</span></button>)}
          {user?.role === "admin" && <button className="btn sec" onClick={() => go("admin")}><Shield size={16} />Dashboard</button>}{who || <button className="btn sec" onClick={() => go("login")}>Masuk Akun</button>}
        </nav></header>
        <main className="max-w-6xl mx-auto px-4 pb-28">
          {page === "landing" && <Landing events={events} orgs={orgs} go={go} open={(id) => { setSel(id); go("detail"); }} />}
          {page === "login" && <Login login={login} />}
          {page === "portal" && <Portal login={login} orgs={orgs} />}
          {page === "home" && <>
            <section className="py-6 grid md:grid-cols-2 gap-4 items-end anim-up">
              <div><h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Temukan kegiatan kampus berikutnya</h1><p className="mt-2 text-gray-600"><b className="mono text-white">{events.filter((e) => sisa(e) > 0).length}</b> acara aktif, <b className="mono text-white">{events.reduce((n, e) => n + Math.max(0, sisa(e)), 0)}</b> kursi tersedia</p></div>
              <label className="glass search-box flex items-center gap-2 px-4 transition-all"><Search size={18} className="text-gray-500 shrink-0" /><input className="w-full bg-transparent py-3 outline-none" aria-label="Cari kegiatan" placeholder="Cari judul atau penyelenggara…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
            </section>
            <div className="flex gap-2 overflow-x-auto pb-4 anim-up d-1">
              {["Semua", H, B, S, R, ...(events.some((e) => e.kat === "UKM Lainnya") ? ["UKM Lainnya"] : [])].map((k) => (
                <button key={k} aria-pressed={!onlySaved && kat === k} className={"btn whitespace-nowrap " + (!onlySaved && kat === k ? "pri" : "sec")} onClick={() => { setKat(k); setOnlySaved(false); }}>{k}</button>
              ))}
              <button aria-pressed={onlySaved} className={"btn whitespace-nowrap " + (onlySaved ? "pri" : "sec")} onClick={() => { setOnlySaved(!onlySaved); setKat("Semua"); }}>
                <Bookmark size={16} />Disimpan
              </button>
            </div>
            {loading ? <div className="grid md:grid-cols-2 gap-4">{[1, 2].map((i) => <div key={i} className="glass h-48 animate-pulse" />)}</div>
              : !list.length ? <Empty title="Belum ada kegiatan yang cocok" text="Coba kata kunci lain atau hapus filter." label="Hapus filter" onClick={() => { setQ(""); setKat("Semua"); setOnlySaved(false); }} />
                : <div className="grid md:grid-cols-2 gap-4">{list.map((e, i) => <article key={e.id} className={"glass card-hover overflow-hidden flex flex-col anim-up " + (i === 0 ? "md:col-span-2 md:flex-row" : "")} style={{ animationDelay: `${i * 0.06}s` }}>
                  {e.poster && (
                    <div className={i === 0 ? "md:w-72 shrink-0 bg-black/30" : "h-48 w-full bg-black/30"}>
                      <img src={e.poster} alt={"Poster " + e.judul} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col gap-3">
                    <div className="flex justify-between items-center gap-2"><div className="flex gap-2 flex-wrap"><Badge c="#1856FF">{e.org}</Badge><Badge c={statusKuota(e)[1]}>{statusKuota(e)[0]}</Badge><Badge c="#8B5CF6">{e.skp} SKP</Badge></div>
                      <button className="btn sec" aria-label="Simpan acara" aria-pressed={saved.includes(e.id)} onClick={() => setSaved((s) => (s.includes(e.id) ? s.filter((x) => x !== e.id) : [...s, e.id]))}><Bookmark size={16} fill={saved.includes(e.id) ? "#8FB0FF" : "none"} /></button></div>
                    <h2 className="text-xl font-bold">{e.judul}</h2><p className="text-sm mono text-gray-600">{e.tgl} • {e.lokasi}</p><Bar e={e} />
                    <div className="flex justify-between items-center mt-auto pt-2"><b className="mono text-lg text-blue-300">{rp(e.biaya)}</b><button className="btn sec" onClick={() => { setSel(e.id); go("detail"); }}>Lihat Detail <ArrowRight size={15} /></button></div>
                  </div>
                </article>)}</div>}
          </>}
          {page === "detail" && event && <div className="grid lg:grid-cols-3 gap-4 mt-4 anim-up">
            <article className="glass p-6 lg:col-span-2 space-y-4">
              <button className="btn sec" onClick={() => go("home")}>← Kembali</button>
              {event.poster && (
                <div className="rounded-2xl overflow-hidden border border-white/15 bg-black/30">
                  <img src={event.poster} alt={"Poster " + event.judul} className="w-full max-h-[520px] object-contain mx-auto" />
                </div>
              )}
              <h1 className="text-3xl font-extrabold tracking-tight">{event.judul}</h1>
              <p className="text-gray-500 leading-relaxed">{event.desk}</p>
              <dl className="grid sm:grid-cols-2 gap-3 text-sm pt-2">{[["Penyelenggara", event.org], ["Jadwal", event.tgl], ["Lokasi", event.lokasi], ["Ketentuan Sertifikat", event.syarat], ["Benefit", event.skp + " poin SKP"]].map(([a, b]) => <div key={a} className="p-3 rounded-xl bg-white"><dt className="text-gray-500 text-xs">{a}</dt><dd className="font-bold mt-0.5">{b}</dd></div>)}</dl>
            </article>
            <aside className="glass p-5 space-y-4 self-start lg:sticky top-24"><b className="mono text-2xl block text-blue-300">{rp(event.biaya)}</b><Bar e={event} /><button className="btn pri w-full" disabled={sisa(event) <= 0} onClick={() => go("daftar")}>{sisa(event) <= 0 ? "Pendaftaran ditutup" : "Daftar Sekarang"}</button><button className="btn sec w-full" onClick={() => { setCtx(event.id); go("chat"); }}>Tanya AI Seputar Acara Ini</button></aside>
          </div>}
          {page === "daftar" && event && <Register user={user} e={event} submit={registerEvent} back={() => go("detail")} />}
          {page === "bayar" && <Pay r={myRegs.find((r) => r.kode === kode) || myRegs[0]} setToast={setToast} done={async () => { await loadMyTickets(); go("tiket"); setToast("Bukti terkirim ke server, menunggu verifikasi"); }} />}
          {page === "tiket" && user && <div className="space-y-4 max-w-3xl mx-auto mt-4 anim-up"><h1 className="text-2xl font-extrabold">Tiket Saya</h1>
            {!myRegs.length && <Empty title="Belum ada tiket" text="Tiket muncul setelah kamu mendaftar kegiatan." label="Lihat kegiatan" onClick={() => go("home")} />}
            {myRegs.map((r) => { const ok = r.status === "Terverifikasi"; return <article key={r.kode} className="glass shine card-hover">
              <div className="p-5"><Badge c={ok ? "#07CA6B" : "#E89558"}>{r.status}</Badge><h2 className="text-xl font-bold mt-2">{r.eventTitle}</h2><p className="text-sm">{r.nama} ({r.nim})</p><p className="text-sm mono text-gray-500">{r.eventTgl} • {r.eventLokasi}</p></div>
              <div className="border-t border-dashed border-gray-500 p-5 flex flex-wrap gap-4 items-center justify-between">{ok ? <QR code={r.kode} /> : <p className="text-sm">QR aktif setelah terverifikasi.</p>}<b className="mono">{r.kode}</b>
                {r.status === "Menunggu pembayaran" ? <button className="btn pri" onClick={() => { setKode(r.kode); go("bayar"); }}>Unggah bukti bayar</button> : <button className="btn sec" disabled={!ok} onClick={() => { save(r.kode + ".txt", `E-TICKET ${r.kode}\n${r.eventTitle}\n${r.nama} (${r.nim})\n${r.eventTgl}, ${r.eventLokasi}`, "text/plain"); setToast("E-Ticket " + r.kode + " diunduh"); }}><Download size={16} />Unduh E-Ticket</button>}</div>
            </article>; })}</div>}
          {page === "akun" && user?.role === "mhs" && (
            <StudentProfile user={user} updateUserState={updateUserState} myRegs={myRegs} saved={saved} go={go} logout={logout} setToast={setToast} />
          )}
          {page === "chat" && <div className="glass p-4 max-w-3xl mx-auto mt-4 anim-up" style={{ height: "72vh" }}>{chat}</div>}
        </main>
        {page !== "portal" && (
          <footer className="border-t border-white/15 bg-white/[0.03] backdrop-blur-md mt-12">
            <div className="max-w-6xl mx-auto px-4 py-12 grid gap-8 md:grid-cols-12">
              <div className="md:col-span-5 space-y-3">
                <div className="flex items-center gap-2 font-extrabold text-lg tracking-tight text-white">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  ORMAWA<span className="text-blue-400">HUB</span>
                </div>
                <p className="text-sm text-gray-500 leading-relaxed max-w-sm">
                  Platform terpadu pendaftaran kegiatan Ormawa & UKM kampus dengan database PostgreSQL, E-Ticket QR instan, dan asisten AI 24/7.
                </p>
                <p className="text-xs mono text-gray-500 pt-2">© 2026 ORMAWAHUB • Terhubung PostgreSQL Docker</p>
              </div>
              <div className="md:col-span-3 space-y-2.5 text-sm">
                <p className="font-bold text-white">Akses Mahasiswa</p>
                <ul className="space-y-2 text-gray-500">
                  <li><button className="hover:text-white transition-colors" onClick={() => go("home")}>Jelajahi Kegiatan</button></li>
                  <li><button className="hover:text-white transition-colors" onClick={() => go("tiket")}>Cek E-Ticket Saya</button></li>
                  <li><button className="hover:text-white transition-colors" onClick={() => go("akun")}>Profil & Akun Mahasiswa</button></li>
                </ul>
              </div>
              <div className="md:col-span-4">
                <div className="glass p-4 space-y-3 border-blue-400/25">
                  <div className="flex items-center gap-2 text-sm font-bold text-white"><Shield size={16} className="text-blue-400" /><span>Akses Pengelola & Panitia</span></div>
                  <p className="text-xs text-gray-500 leading-relaxed">Khusus pengurus Ormawa/UKM terdaftar dan Superadmin Kemahasiswaan.</p>
                  <button className="btn sec w-full text-xs" onClick={() => go("portal")}>Masuk Portal Panitia & Superadmin <ArrowRight size={14} /></button>
                </div>
              </div>
            </div>
          </footer>
        )}
        {page !== "chat" && (
          <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
            {float && <div className="glass p-3 anim-up" style={{ width: "min(360px,calc(100vw - 32px))", height: "min(480px,70vh)", background: "rgba(12,18,40,.94)" }}>{chat}</div>}
            <button className="btn pri pulse-ai" aria-expanded={float} onClick={() => setFloat(!float)}>{float ? <X size={18} /> : <MessageCircle size={18} />}{float ? "Tutup" : "Tanya AI"}</button>
          </div>
        )}
      </>}
      {toast && <div role="status" className="fixed top-20 left-4 right-4 sm:left-auto z-50 dark rounded-xl px-4 py-3 text-sm flex items-center gap-2 border border-white/15 anim-up"><Check size={16} className="text-emerald-400" />{toast}</div>}
    </div>
  </div>;
}

function StudentProfile({ user, updateUserState, myRegs, saved, go, logout, setToast }) {
  const [nama, setNama] = useState(user.nama || "");
  const [prodi, setProdi] = useState(user.prodi || "Teknik Informatika");
  const [angkatan, setAngkatan] = useState(user.angkatan || "2024");
  const [wa, setWa] = useState(user.wa || "");
  const [pwBaru, setPwBaru] = useState("");
  const [pwKonfirm, setPwKonfirm] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const totalSkp = myRegs.reduce((sum, r) => (r.status === "Terverifikasi" ? sum + (r.eventSkp || 0) : sum), 0);

  const saveProfile = async () => {
    if (!nama.trim()) return setErr("Nama lengkap tidak boleh kosong.");
    if (pwBaru && pwBaru.length < 6) return setErr("Kata sandi baru minimal 6 karakter.");
    if (pwBaru && pwBaru !== pwKonfirm) return setErr("Konfirmasi kata sandi tidak cocok.");

    setSaving(true);
    try {
      const res = await api("/mahasiswa/profile", {
        method: "PATCH",
        body: JSON.stringify({ nama, prodi, angkatan, wa, ...(pwBaru ? { password: pwBaru } : {}) })
      });
      updateUserState(res.user);
      setPwBaru(""); setPwKonfirm(""); setErr("");
      setToast("Profil & kata sandi tersimpan ke database PostgreSQL!");
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-4 space-y-6 anim-up">
      <div className="glass p-6 flex flex-wrap items-center justify-between gap-4 border-blue-400/25">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-2xl font-extrabold text-white shadow-lg">
            {user.nama.charAt(0).toUpperCase()}
          </div>
          <div>
            <Badge c="#1856FF">Akun Mahasiswa Terdaftar di DB</Badge>
            <h1 className="text-2xl font-extrabold mt-1.5">{user.nama}</h1>
            <p className="text-xs mono text-gray-500 mt-0.5">{user.nim} • {user.email}</p>
          </div>
        </div>
        <button className="btn sec text-xs" onClick={logout}>Keluar Akun</button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="glass p-4"><p className="text-xs text-gray-500">Kegiatan Diikuti</p><b className="mono text-2xl mt-1 block">{myRegs.length}</b></div>
        <div className="glass p-4"><p className="text-xs text-gray-500">Poin SKP Terverifikasi</p><b className="mono text-2xl text-blue-400 mt-1 block">{totalSkp} SKP</b></div>
        <div className="glass p-4"><p className="text-xs text-gray-500">Acara Disimpan</p><b className="mono text-2xl text-amber-300 mt-1 block">{saved.length}</b></div>
      </div>

      <div className="grid md:grid-cols-12 gap-4">
        <section className="glass p-6 md:col-span-7 space-y-4">
          <div className="flex items-center gap-2"><KeyRound size={18} className="text-blue-400" /><h2 className="font-bold text-lg">Edit Biodata & Kata Sandi</h2></div>
          <Field label="NIM (Identitas Utama)" value={user.nim} readOnly />
          <Field label="Email Kampus" value={user.email} readOnly />
          <Field label="Nama Lengkap (Untuk E-Sertifikat)" value={nama} onChange={(e) => setNama(e.target.value)} />
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Program Studi" value={prodi} onChange={(e) => setProdi(e.target.value)} />
            <Field label="Angkatan" value={angkatan} onChange={(e) => setAngkatan(e.target.value)} />
          </div>
          <Field label="Nomor WhatsApp" value={wa} onChange={(e) => setWa(e.target.value)} />
          <div className="pt-2 border-t border-white/10 space-y-3">
            <p className="text-xs text-gray-500">Kosongkan kolom sandi di bawah jika tidak ingin mengganti password.</p>
            <Field label="Kata Sandi Baru" type="password" placeholder="Minimal 6 karakter" value={pwBaru} onChange={(e) => setPwBaru(e.target.value)} />
            <Field label="Ulangi Kata Sandi Baru" type="password" placeholder="Ketik ulang kata sandi baru" value={pwKonfirm} onChange={(e) => setPwKonfirm(e.target.value)} />
          </div>
          {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
          <button className="btn pri w-full" disabled={saving} onClick={saveProfile}>{saving ? "Menyimpan..." : "Simpan ke Database"}</button>
        </section>

        <aside className="glass p-6 md:col-span-5 space-y-4 self-start">
          <h2 className="font-bold text-lg">Akses Cepat</h2>
          <p className="text-xs text-gray-500 leading-relaxed">Biodata yang kamu simpan di sini otomatis terisi saat mendaftar acara berikutnya.</p>
          <div className="space-y-2 pt-2">
            <button className="btn sec w-full justify-between" onClick={() => go("tiket")}><span>Lihat E-Ticket Saya ({myRegs.length})</span><ArrowRight size={15} /></button>
            <button className="btn sec w-full justify-between" onClick={() => go("home")}><span>Jelajahi Kegiatan Kampus</span><ArrowRight size={15} /></button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Register({ e, submit, back, user }) {
  const F = [["nama", "Nama lengkap *"], ["nim", "NIM *"], ["prodi", "Program studi *"], ["angkatan", "Angkatan *"], ["email", "Email *"], ["wa", "Nomor WhatsApp *"]];
  const [d, setD] = useState({ nama: user.nama || "", nim: user.nim || "", prodi: user.prodi || "", angkatan: user.angkatan || "", email: user.email || "", wa: user.wa === "-" ? "" : user.wa || "" });
  const [seen, setSeen] = useState({}), [step, setStep] = useState(0), [err, setErr] = useState(""), [busy, setBusy] = useState(false);

  const bad = (k) => { const v = d[k].trim(); if (!v) return "Wajib diisi"; if (k === "email" && !/^\S+@\S+\.\S+$/.test(v)) return "Format email belum benar"; if (k === "wa" && !/^(\+62|62|0)8\d{7,12}$/.test(v)) return "Contoh: 081234567890"; if (k === "angkatan" && !/^20\d{2}$/.test(v)) return "Isi 4 digit tahun"; return ""; };
  const part = step ? F.slice(4) : F.slice(0, 4);
  const next = async () => {
    setSeen((s) => ({ ...s, ...Object.fromEntries(part.map(([k]) => [k, true])) }));
    if (part.some(([k]) => bad(k))) return;
    if (!step) return setStep(1);
    setBusy(true);
    const msg = await submit(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.trim()])));
    setBusy(false);
    if (msg) setErr(msg);
  };
  return <div className="grid lg:grid-cols-3 gap-4 mt-4 anim-up">
    <div className="glass p-6 lg:col-span-2 space-y-4"><h1 className="text-2xl font-extrabold">{step ? "Kontak" : "Data mahasiswa"}</h1><p className="text-sm text-gray-600">Langkah <span className="mono">{step + 1}/2</span></p>
      {part.map(([k, l]) => <Field key={k} label={l} value={d[k]} readOnly={k === "nim" || k === "email"} error={seen[k] && bad(k)} onChange={(x) => setD({ ...d, [k]: x.target.value })} onBlur={() => setSeen((s) => ({ ...s, [k]: true }))} />)}
      {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
      <div className="flex gap-2 pt-2"><button className="btn sec" onClick={() => (step ? setStep(0) : back())}>Kembali</button><button className="btn pri" disabled={busy} onClick={next}>{busy ? "Memproses..." : step ? (e.biaya ? "Lanjut ke pembayaran" : "Terbitkan E-Ticket") : "Lanjut"}</button></div></div>
    <aside className="glass p-5 self-start"><p className="text-sm text-gray-500">Nama di sertifikat</p><p className="text-2xl font-extrabold break-words mt-1">{d.nama || "Nama kamu"}</p><p className="mt-4 text-sm font-bold">{e.judul}</p><p className="mono text-blue-400 mt-1">{rp(e.biaya)}</p></aside>
  </div>;
}

function Pay({ r, done, setToast }) {
  const [file, setFile] = useState(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  if (!r) return null;
  const pick = (f) => { if (!f) return; if (!/^(image\/|application\/pdf)/.test(f.type) || f.size > 5e6) { setFile(null); return setErr("Gunakan gambar atau PDF maksimal 5 MB."); } setErr(""); setFile(f); };
  const rek = "1234567890";
  const uploadProof = async () => {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("bukti_pembayaran", file);
      await api(`/pendaftaran/${r.kode}/bukti`, { method: "POST", body: fd });
      await done();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  return <div className="glass p-6 max-w-xl mx-auto mt-4 space-y-4 anim-up"><h1 className="text-2xl font-extrabold">Pembayaran</h1><p>{r.eventTitle}</p>
    <div className="flex flex-wrap gap-4 items-center"><QR code={"QRIS" + r.kode} /><div className="space-y-1"><p className="text-sm text-gray-500">Bank contoh, a.n. Bendahara Panitia</p><b className="mono text-lg block">{rek}</b><button className="btn sec" onClick={() => navigator.clipboard.writeText(rek).then(() => setToast("Nomor rekening disalin"), () => setToast("Gagal menyalin"))}><Copy size={16} />Salin</button></div></div>
    <label className="block border-2 border-dashed border-gray-500 rounded-2xl p-6 text-center cursor-pointer hover:border-blue-400 transition-colors" onDragOver={(x) => x.preventDefault()} onDrop={(x) => { x.preventDefault(); pick(x.dataTransfer.files[0]); }}><Upload className="mx-auto mb-2" />Seret bukti bayar ke sini atau pilih berkas<input type="file" accept="image/*,application/pdf" className="block mx-auto mt-3 text-sm" onChange={(x) => pick(x.target.files[0])} /></label>
    {file && <p className="mono text-sm break-all">{file.name} ({Math.ceil(file.size / 1024)} KB)</p>}{err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
    <button className="btn pri w-full" disabled={!file || busy} onClick={uploadProof}>{busy ? "Mengunggah..." : "Kirim bukti bayar"}</button></div>;
}

function Admin({ events, orgs, reloadPublic, tab, setTab, setToast, exit, who, start, sup, logout }) {
  const blankF = { q: "", keys: "", a: "" };
  const blankE = { judul: "", id_ormawa: orgs[0]?.id || 1, tgl: "", lokasi: "", biaya: 0, kuota: 50, desk: "", poster: null, posterFile: null, preview: null, hapusPoster: false };
  const [org, setOrg] = useState(start), [f, setF] = useState(blankF), [g, setG] = useState(blankE), [s, setS] = useState(""), [proof, setProof] = useState(null), [del, setDel] = useState(null), [err, setErr] = useState("");
  const [regs, setRegs] = useState([]), [faqs, setFaqs] = useState([]), [queue, setQueue] = useState([]), [accounts, setAccounts] = useState([]), [students, setStudents] = useState([]);
  const [editAcc, setEditAcc] = useState(null), [editMhs, setEditMhs] = useState(null), [qUser, setQUser] = useState("");

  const digits = (v) => String(v ?? "").replace(/\D/g, "");
  const fmtRibuan = (v) => {
    const num = digits(v);
    return num ? Number(num).toLocaleString("id-ID") : "";
  };

  const loadAdmin = async () => {
    try {
      const data = await api("/admin/dashboard");
      setRegs(data.pendaftar.map(mapReg));
      setFaqs(data.faqs.map((x) => ({ id: x.id_faq, q: x.pertanyaan, keys: x.kategori, a: x.jawaban, org: x.ormawa?.nama_ormawa || null })));
      setQueue(data.unanswered.map((x) => ({ id: x.id, q: x.pertanyaan })));
      if (sup) {
        setAccounts(data.allOrmawa.map((o) => ({ id: o.id_ormawa, org: o.nama_ormawa, kat: o.kategori, email: o.email_admin, status: o.status_approval === "APPROVED" ? "Disetujui" : "Menunggu" })));
        setStudents(data.allMahasiswa.map((m) => ({ id: m.id_mahasiswa, nim: m.nim, nama: m.nama_mahasiswa, email: m.email, prodi: m.program_studi, angkatan: m.angkatan })));
      }
    } catch (e) {
      setToast("Gagal memuat dashboard: " + e.message);
    }
  };

  useEffect(() => { loadAdmin(); }, []);

  const evs = events.filter((e) => org === "Semua" || e.org === org);
  const rows = regs.filter((r) => evs.some((e) => e.id === r.eventId));
  const shown = rows.filter((r) => (r.nama + r.nim + r.kode).toLowerCase().includes(s.toLowerCase()));
  const total = evs.reduce((n, e) => n + e.terisi, 0), wait = rows.filter((r) => r.status.startsWith("Menunggu")).length;

  const pickPoster = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5e6) {
      return setErr("Poster harus berupa gambar (JPG/PNG/WebP) maksimal 5 MB.");
    }
    setErr("");
    setG((prev) => ({ ...prev, posterFile: file, preview: URL.createObjectURL(file), hapusPoster: false }));
  };

  const saveFaq = async () => {
    if (!f.q.trim() || !f.a.trim()) return setErr("Pertanyaan dan jawaban wajib diisi.");
    try {
      if (f.id) {
        await api(`/admin/faq/${f.id}`, { method: "PUT", body: JSON.stringify({ pertanyaan: f.q, jawaban: f.a, kategori: f.keys || "Umum" }) });
      } else {
        await api("/admin/faq", { method: "POST", body: JSON.stringify({ pertanyaan: f.q, jawaban: f.a, kategori: f.keys || "Umum", inquiryId: f.from }) });
      }
      setF(blankF); setErr("");
      await loadAdmin();
      setToast("FAQ tersimpan di PostgreSQL");
    } catch (e) {
      setErr(e.message);
    }
  };

  const saveEvent = async () => {
    const old = events.find((e) => e.id === g.id), min = old ? old.terisi : 1;
    const biayaAngka = Number(digits(g.biaya) || 0);
    const kuotaAngka = Number(digits(g.kuota) || 0);

    if (!g.judul.trim() || !g.tgl || !g.lokasi.trim() || kuotaAngka < min || biayaAngka < 0) {
      return setErr(`Lengkapi judul, tanggal, lokasi. Kuota minimal ${min}, biaya tidak boleh negatif.`);
    }
    try {
      const fd = new FormData();
      fd.append("nama_event", g.judul);
      fd.append("tanggal_event", g.tgl);
      fd.append("waktu_lokasi", g.lokasi);
      fd.append("kuota", kuotaAngka);
      fd.append("biaya", biayaAngka);
      fd.append("deskripsi", g.desk || "");
      if (g.id_ormawa) fd.append("id_ormawa", g.id_ormawa);
      if (g.posterFile) fd.append("poster", g.posterFile);
      if (g.hapusPoster) fd.append("hapus_poster", "true");

      if (g.id) await api(`/events/${g.id}`, { method: "PUT", body: fd });
      else await api("/events", { method: "POST", body: fd });
      setG(blankE); setErr("");
      await reloadPublic();
      setToast("Kegiatan & poster tersimpan di PostgreSQL");
    } catch (e) {
      setErr(e.message);
    }
  };

  const saveAcc = async () => {
    try {
      await api(`/superadmin/ormawa/${editAcc.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          nama_ormawa: editAcc.org,
          kategori: editAcc.kat,
          email_admin: editAcc.email,
          status_approval: editAcc.status === "Disetujui" ? "APPROVED" : "PENDING",
          ...(editAcc.pw ? { password: editAcc.pw } : {})
        })
      });
      setEditAcc(null);
      await Promise.all([loadAdmin(), reloadPublic()]);
      setToast("Data Ormawa/UKM diperbarui di PostgreSQL");
    } catch (e) {
      setToast(e.message);
    }
  };

  const saveMhs = async () => {
    try {
      await api(`/superadmin/mahasiswa/${editMhs.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          nim: editMhs.nim,
          nama_mahasiswa: editMhs.nama,
          email: editMhs.email,
          ...(editMhs.pw ? { password: editMhs.pw } : {})
        })
      });
      setEditMhs(null);
      await loadAdmin();
      setToast("Akun mahasiswa diperbarui di PostgreSQL");
    } catch (e) {
      setToast(e.message);
    }
  };

  const csv = () => {
    const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const data = [["Kode", "Nama", "NIM", "Prodi", "Angkatan", "Email", "WhatsApp", "Kegiatan", "Status"], ...shown.map((r) => [r.kode, r.nama, r.nim, r.prodi, r.angkatan, r.email, r.wa, r.eventTitle, r.status])];
    save("rekap-pendaftar.csv", "\ufeff" + data.map((r) => r.map(cell).join(",")).join("\n"), "text/csv"); setToast("CSV diekspor");
  };

  const pendingOrgs = accounts.filter((a) => a.status === "Menunggu");
  const activePoster = g.preview || (!g.hapusPoster ? g.poster : null);

  return <div className="md:flex min-h-screen">
    <aside className="bg-white/[0.04] backdrop-blur-2xl p-4 md:w-64 flex md:flex-col gap-2 overflow-x-auto border-b md:border-b-0 md:border-r border-white/15">
      <div className="hidden md:flex items-center gap-2 px-2 py-3 mb-2 border-b border-white/10">
        <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
        <span className="font-extrabold tracking-tight text-base">ORMAWA<span className="text-blue-400">HUB</span></span>
      </div>
      {[
        ["dash", "Dashboard & FAQ", LayoutDashboard],
        ["daftar", "Pendaftar & Bayar", Users],
        ["acara", "Kelola Kegiatan", Calendar],
        ...(sup ? [["db", `Ormawa & Akun${pendingOrgs.length ? ` (${pendingOrgs.length})` : ""}`, Shield]] : []),
      ].map(([id, l, I]) => <button key={id} className={"btn justify-start whitespace-nowrap " + (tab === id ? "pri" : "ghost")} onClick={() => { setTab(id); setErr(""); }}><I size={16} />{l}</button>)}
      <button className="btn sec md:mt-auto whitespace-nowrap" onClick={exit}>Lihat situs publik</button>
      <button className="btn ghost whitespace-nowrap text-rose-300" onClick={logout}>Keluar Akun</button>
    </aside>

    <main className="flex-1 p-4 md:p-6 space-y-4 min-w-0 anim-up">
      <div className="glass p-4 flex flex-wrap justify-between items-center gap-2">
        <div>
          <span className="text-xs mono text-blue-400 uppercase tracking-wider">{sup ? "Panel Kendali Pusat • PostgreSQL" : "Panel Pengurus Organisasi"}</span>
          <b className="block text-lg">{sup ? "Superadmin Kemahasiswaan" : "Admin " + start}</b>
        </div>
        {who}
      </div>

      {sup && <div className="flex flex-wrap items-center gap-3">
        <select className="in" style={{ maxWidth: 260 }} aria-label="Filter organisasi" value={org} onChange={(e) => setOrg(e.target.value)}>{["Semua", ...orgs.map((o) => o.nama)].map((o) => <option key={o} value={o}>{o === "Semua" ? "Semua Ormawa/UKM" : o}</option>)}</select>
        {pendingOrgs.length > 0 && tab !== "db" && (
          <button className="btn sec text-xs border-amber-400/40 text-amber-200" onClick={() => setTab("db")}>
            Ada {pendingOrgs.length} pengajuan Ormawa/UKM baru menunggu persetujuan →
          </button>
        )}
      </div>}

      <div className="glass grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
        {[["Total pendaftar", total], ["Menunggu verifikasi", wait], ["Terverifikasi", total - wait], ["Sisa kuota", evs.reduce((n, e) => n + Math.max(0, sisa(e)), 0)]].map(([l, v]) => <div key={l} className="p-4"><p className="text-sm text-gray-600">{l}</p><b className="mono text-3xl mt-1 block">{v}</b></div>)}
      </div>

      {tab === "dash" && <div className="grid lg:grid-cols-3 gap-4">
        <section className="glass p-5 lg:col-span-2 space-y-3"><h2 className="font-bold text-lg">FAQ Knowledge Base</h2>
          <Field label="Pertanyaan" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /><Field label="Kategori / Kata kunci" value={f.keys} onChange={(e) => setF({ ...f, keys: e.target.value })} /><Field label="Jawaban" value={f.a} onChange={(e) => setF({ ...f, a: e.target.value })} />
          {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}<button className="btn pri" onClick={saveFaq}>{f.id ? "Simpan perubahan" : "Tambah FAQ"}</button>{(f.id || f.from) && <button className="btn sec ml-2" onClick={() => setF(blankF)}>Batal</button>}
          <div className="overflow-x-auto pt-2"><table className="w-full text-sm"><tbody>{faqs.map((x) => <tr key={x.id} className="border-t border-white/10"><td className="py-3 pr-2"><b>{x.q}</b>{x.org && <span className="ml-2 text-xs mono text-blue-300">[{x.org}]</span>}<br /><span className="text-gray-500">{x.a}</span></td><td className="whitespace-nowrap text-right"><button className="btn ghost" onClick={() => setF(x)}><Pencil size={16} /></button><button className="btn ghost" onClick={async () => { if (del === x.id) { await api(`/admin/faq/${x.id}`, { method: "DELETE" }); setDel(null); loadAdmin(); } else setDel(x.id); }}>{del === x.id ? "Yakin?" : <Trash2 size={16} />}</button></td></tr>)}</tbody></table></div>
        </section>
        <div className="space-y-4"><section className="glass p-5 space-y-3"><h2 className="font-bold text-lg">Belum Terjawab</h2>{!queue.length && <p className="text-sm text-gray-500">Semua pertanyaan sudah ditindaklanjuti.</p>}{queue.map((x) => <div key={x.id} className="text-sm border-t border-white/10 pt-3"><p>{x.q}</p><button className="btn sec mt-2" onClick={() => setF({ q: x.q, keys: "Umum", a: "", from: x.id })}>Tindak lanjut</button></div>)}</section>
          <section className="glass p-5 space-y-3"><h2 className="font-bold text-lg">Kuota Kegiatan</h2>{evs.map((e) => <div key={e.id}><p className="text-sm mb-1">{e.judul}</p><Bar e={e} /></div>)}</section></div>
      </div>}

      {tab === "daftar" && <section className="glass p-5 space-y-3">
        <div className="flex flex-wrap gap-2"><input className="in flex-1" placeholder="Cari nama, NIM, atau kode" value={s} onChange={(e) => setS(e.target.value)} /><button className="btn sec" disabled={!shown.length} onClick={csv}>Ekspor CSV</button></div>
        {!shown.length ? <Empty title="Tidak ada pendaftar" text="Belum ada mahasiswa yang mendaftar." /> : <div className="overflow-x-auto"><table className="w-full text-sm whitespace-nowrap"><thead><tr className="text-left text-gray-500">{["Peserta", "Kegiatan", "Status", "Aksi"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{shown.map((r) => <tr key={r.kode} className="border-t border-white/10"><td className="p-2"><b>{r.nama}</b><br /><span className="mono text-xs text-gray-500">{r.nim} / {r.kode}</span></td><td className="p-2">{r.eventTitle}</td><td className="p-2">{r.status}</td><td className="p-2">{r.bukti && <button className="btn sec mr-2" onClick={() => setProof(r)}>Lihat bukti</button>}{r.status === "Menunggu verifikasi" && <button className="btn pri" onClick={async () => { await api(`/admin/verifikasi/${r.id}`, { method: "PATCH" }); await loadAdmin(); setToast("Terverifikasi, E-Ticket aktif"); }}>Verifikasi</button>}</td></tr>)}</tbody></table></div>}
        {proof && <div className="border-t border-white/10 pt-3 space-y-2"><p className="mono text-sm break-all">{proof.nama}: {proof.bukti.name}</p><img src={proof.bukti.url} alt="Bukti bayar" className="max-h-80 rounded-xl" /><button className="btn sec" onClick={() => setProof(null)}>Tutup</button></div>}
      </section>}

      {sup && tab === "db" && <div className="space-y-6">
        <section className="glass p-5 space-y-4 border-amber-400/25">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div><h2 className="font-bold text-lg">Persetujuan Pendaftaran Ormawa & UKM Baru</h2><p className="text-xs text-gray-500">Data diambil langsung dari tabel Ormawa PostgreSQL.</p></div>
            <Badge c={pendingOrgs.length ? "#E89558" : "#07CA6B"}>{pendingOrgs.length} Menunggu</Badge>
          </div>
          {!pendingOrgs.length ? <p className="text-sm text-gray-500 py-2">Semua pengajuan Ormawa/UKM sudah diproses.</p> : (
            <div className="grid md:grid-cols-2 gap-3">
              {pendingOrgs.map((a) => (
                <div key={a.id} className="p-4 rounded-xl bg-white/[0.06] border border-white/15 space-y-3">
                  <div><Badge c="#E89558">{a.kat}</Badge><h3 className="font-extrabold text-base mt-2">{a.org}</h3><p className="text-xs mono text-gray-500 mt-0.5">{a.email}</p></div>
                  <div className="flex gap-2 pt-2 border-t border-white/10">
                    <button className="btn pri flex-1 text-xs" onClick={async () => {
                      await api(`/superadmin/ormawa/${a.id}`, { method: "PATCH", body: JSON.stringify({ status_approval: "APPROVED" }) });
                      await Promise.all([loadAdmin(), reloadPublic()]);
                      setToast(a.org + " disetujui di PostgreSQL!");
                    }}>Setujui & Aktifkan</button>
                    <button className="btn sec text-xs" onClick={async () => {
                      await api(`/superadmin/ormawa/${a.id}`, { method: "DELETE" });
                      await loadAdmin();
                      setToast("Pengajuan " + a.org + " ditolak");
                    }}>Tolak</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass p-5 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div><h2 className="font-bold text-lg">Database Ormawa/UKM ({accounts.length})</h2><p className="text-xs text-gray-500">Kelola profil, email, status approval, dan reset password panitia.</p></div>
            <input className="in" style={{ maxWidth: 260 }} placeholder="Cari Ormawa atau email…" value={qUser} onChange={(e) => setQUser(e.target.value)} />
          </div>

          {editAcc && (
            <div className="p-4 rounded-xl bg-blue-500/15 border border-blue-400/30 space-y-3">
              <p className="font-bold text-sm text-blue-300">Edit Data Organisasi: {editAcc.org}</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <Field label="Nama Ormawa/UKM" value={editAcc.org} onChange={(e) => setEditAcc({ ...editAcc, org: e.target.value })} />
                <label className="block text-sm font-bold">Kategori<select className="in mt-1.5 font-normal" value={editAcc.kat} onChange={(e) => setEditAcc({ ...editAcc, kat: e.target.value })}>{[H, B, S, R, "UKM Lainnya"].map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
                <label className="block text-sm font-bold">Status Akun<select className="in mt-1.5 font-normal" value={editAcc.status} onChange={(e) => setEditAcc({ ...editAcc, status: e.target.value })}><option value="Disetujui">Disetujui (APPROVED)</option><option value="Menunggu">Menunggu (PENDING)</option></select></label>
                <Field label="Email Login Panitia" value={editAcc.email} onChange={(e) => setEditAcc({ ...editAcc, email: e.target.value })} />
                <Field label="Reset Password Baru (Opsional)" type="password" placeholder="Kosongkan jika tetap" value={editAcc.pw || ""} onChange={(e) => setEditAcc({ ...editAcc, pw: e.target.value })} />
              </div>
              <div className="flex gap-2 pt-1"><button className="btn pri text-xs" onClick={saveAcc}>Simpan Perubahan</button><button className="btn sec text-xs" onClick={() => setEditAcc(null)}>Batal</button></div>
            </div>
          )}

          <div className="overflow-x-auto"><table className="w-full text-sm whitespace-nowrap">
            <thead><tr className="text-left text-gray-500 border-b border-white/10"><th className="p-2.5">Ormawa / UKM</th><th className="p-2.5">Kategori</th><th className="p-2.5">Email Login</th><th className="p-2.5">Status</th><th className="p-2.5 text-right">Aksi</th></tr></thead>
            <tbody>{accounts.filter((a) => (a.org + a.email + a.kat).toLowerCase().includes(qUser.toLowerCase())).map((a) => (
              <tr key={a.id} className="border-t border-white/10 hover:bg-white/[0.03]">
                <td className="p-2.5 font-bold">{a.org}</td><td className="p-2.5 text-gray-500">{a.kat}</td><td className="p-2.5 mono text-xs">{a.email}</td>
                <td className="p-2.5"><Badge c={a.status === "Disetujui" ? "#07CA6B" : "#E89558"}>{a.status}</Badge></td>
                <td className="p-2.5 text-right space-x-1">
                  <button className="btn sec text-xs px-2.5 min-h-[34px]" onClick={() => setEditAcc({ ...a, pw: "" })}><Pencil size={14} /> Edit</button>
                  <button className="btn ghost text-xs px-2.5 min-h-[34px] text-rose-300" onClick={async () => { await api(`/superadmin/ormawa/${a.id}`, { method: "DELETE" }); await Promise.all([loadAdmin(), reloadPublic()]); setToast("Ormawa dihapus"); }}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}</tbody>
          </table></div>
        </section>

        <section className="glass p-5 space-y-4">
          <div><h2 className="font-bold text-lg">Database Mahasiswa ({students.length})</h2><p className="text-xs text-gray-500">Daftar mahasiswa yang tersimpan di PostgreSQL.</p></div>
          {editMhs && (
            <div className="p-4 rounded-xl bg-blue-500/15 border border-blue-400/30 space-y-3">
              <p className="font-bold text-sm text-blue-300">Edit Akun Mahasiswa: {editMhs.nim}</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <Field label="NIM" value={editMhs.nim} onChange={(e) => setEditMhs({ ...editMhs, nim: e.target.value })} />
                <Field label="Nama Lengkap" value={editMhs.nama} onChange={(e) => setEditMhs({ ...editMhs, nama: e.target.value })} />
                <Field label="Email" value={editMhs.email} onChange={(e) => setEditMhs({ ...editMhs, email: e.target.value })} />
                <Field label="Reset Password Baru" type="password" placeholder="Kosongkan jika tetap" value={editMhs.pw || ""} onChange={(e) => setEditMhs({ ...editMhs, pw: e.target.value })} />
              </div>
              <div className="flex gap-2 pt-1"><button className="btn pri text-xs" onClick={saveMhs}>Simpan Akun</button><button className="btn sec text-xs" onClick={() => setEditMhs(null)}>Batal</button></div>
            </div>
          )}
          <div className="overflow-x-auto"><table className="w-full text-sm whitespace-nowrap">
            <thead><tr className="text-left text-gray-500 border-b border-white/10"><th className="p-2.5">NIM</th><th className="p-2.5">Nama</th><th className="p-2.5">Email</th><th className="p-2.5">Prodi / Angkatan</th><th className="p-2.5 text-right">Aksi</th></tr></thead>
            <tbody>{students.map((m) => (
              <tr key={m.id} className="border-t border-white/10 hover:bg-white/[0.03]">
                <td className="p-2.5 mono font-bold">{m.nim}</td><td className="p-2.5">{m.nama}</td><td className="p-2.5 mono text-xs text-gray-500">{m.email}</td><td className="p-2.5 text-xs">{m.prodi} ({m.angkatan})</td>
                <td className="p-2.5 text-right space-x-1">
                  <button className="btn sec text-xs px-2.5 min-h-[34px]" onClick={() => setEditMhs({ ...m, pw: "" })}><Pencil size={14} /> Edit</button>
                  <button className="btn ghost text-xs px-2.5 min-h-[34px] text-rose-300" onClick={async () => { await api(`/superadmin/mahasiswa/${m.id}`, { method: "DELETE" }); await loadAdmin(); setToast("Mahasiswa dihapus"); }}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}</tbody>
          </table></div>
        </section>
      </div>}

      {tab === "acara" && <div className="grid lg:grid-cols-2 gap-4">
        <section className="glass p-5 space-y-3"><h2 className="font-bold text-lg">{g.id ? "Ubah kegiatan" : "Tambah kegiatan"}</h2>
          {sup ? (
            <label className="block text-sm font-bold">Penyelenggara Ormawa/UKM
              <select className="in mt-1.5 font-normal" value={g.id_ormawa} onChange={(e) => setG({ ...g, id_ormawa: e.target.value })}>
                {orgs.map((o) => <option key={o.id} value={o.id}>{o.nama} ({o.kat})</option>)}
              </select>
            </label>
          ) : (
            <p className="text-sm text-gray-500">Penyelenggara: <b className="text-white">{start}</b></p>
          )}
          {[
            ["judul", "Judul"],
            ["tgl", "Tanggal (mis. 24 Oktober 2026)"],
            ["lokasi", "Waktu & Lokasi"],
            ["biaya", "Biaya (Rp) — ketik 0 jika gratis", "money"],
            ["kuota", "Kuota", "money"],
            ["desk", "Deskripsi"]
          ].map(([k, l, t]) => (
            <Field
              key={k}
              label={l}
              type="text"
              inputMode={t === "money" ? "numeric" : undefined}
              placeholder={k === "biaya" ? "Contoh: 70.000" : undefined}
              value={t === "money" ? fmtRibuan(g[k]) : g[k]}
              onChange={(e) => setG({ ...g, [k]: t === "money" ? digits(e.target.value) : e.target.value })}
            />
          ))}

          <div className="space-y-2 pt-1">
            <span className="block text-sm font-bold">Poster Kegiatan (Opsional)</span>
            <label className="block border-2 border-dashed border-white/20 rounded-xl p-4 text-center cursor-pointer hover:border-blue-400 transition-colors bg-white/[0.03]" onDragOver={(x) => x.preventDefault()} onDrop={(x) => { x.preventDefault(); pickPoster(x.dataTransfer.files[0]); }}>
              <ImageIcon className="mx-auto mb-1.5 text-blue-400" size={22} />
              <span className="text-xs text-gray-500 block">Seret poster ke sini atau pilih gambar (JPG/PNG/WebP, maks 5 MB)</span>
              <input type="file" accept="image/*" className="block mx-auto mt-2 text-xs" onChange={(x) => pickPoster(x.target.files[0])} />
            </label>
            {activePoster && (
              <div className="relative rounded-xl overflow-hidden border border-white/15 bg-black/40 p-2 flex items-center justify-between gap-3">
                <img src={activePoster} alt="Preview poster" className="h-24 w-20 object-cover rounded-lg" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate">{g.posterFile ? g.posterFile.name : "Poster tersimpan di server"}</p>
                  <p className="text-xs text-gray-500">Siap ditampilkan di katalog</p>
                </div>
                <button type="button" className="btn sec text-xs px-2.5 min-h-[34px] text-rose-300" onClick={() => setG((prev) => ({ ...prev, posterFile: null, preview: null, hapusPoster: true }))}>Hapus</button>
              </div>
            )}
          </div>

          {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}<button className="btn pri" onClick={saveEvent}>Simpan kegiatan</button>{g.id && <button className="btn sec ml-2" onClick={() => setG(blankE)}>Batal</button>}</section>

        <section className="glass p-5 self-start space-y-2">
          <h2 className="font-bold text-lg mb-2">Daftar Kegiatan Aktif ({evs.length})</h2>
          {evs.map((e) => <div key={e.id} className="flex justify-between items-center gap-3 border-b border-white/10 py-2.5 text-sm">
            <div className="flex items-center gap-3 min-w-0">
              {e.poster ? <img src={e.poster} alt="" className="w-12 h-14 object-cover rounded-lg shrink-0 border border-white/15" /> : <div className="w-12 h-14 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0"><ImageIcon size={16} className="text-gray-500" /></div>}
              <div className="min-w-0"><b className="block truncate">{e.judul}</b><span className="text-xs mono text-gray-500">{e.org} • {e.tgl}</span></div>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button className="btn sec text-xs px-3 min-h-[34px]" onClick={() => setG({ ...e, posterFile: null, preview: null, hapusPoster: false })}>Ubah</button>
              <button className="btn ghost text-xs px-2.5 min-h-[34px] text-rose-300" onClick={async () => { await api(`/events/${e.id}`, { method: "DELETE" }); await reloadPublic(); setToast("Kegiatan dihapus"); }}><Trash2 size={14} /></button>
            </div>
          </div>)}
        </section>
      </div>}
    </main>
  </div>;
}

function Landing({ events, orgs, go, open }) {
  const near = events.slice(0, 3);
  const feat = near[0];
  return <div className="space-y-12 py-8">
    <section className="grid lg:grid-cols-12 gap-8 items-center py-4">
      <div className="lg:col-span-7 anim-up">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-5 bg-blue-500/20 border border-blue-400/30 text-blue-300">
          <Sparkles size={14} /> Platform Terpadu Mahasiswa & Organisasi Kampus
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">Portal Kegiatan <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-amber-200">Ormawa & UKM</span> Terpadu</h1>
        <p className="mt-4 text-lg text-gray-600 leading-relaxed max-w-2xl">Daftar seminar, workshop, dan lomba kampus di satu tempat, lengkap dengan E-Ticket QR instan dan asisten AI 24/7.</p>
        <div className="flex flex-wrap gap-3 mt-7">
          <button className="btn pri" onClick={() => go("home")}>Jelajahi Kegiatan <ArrowRight size={16} /></button>
          <button className="btn sec" onClick={() => go("login")}>Masuk Akun</button>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-8 pt-6 border-t border-white/10 max-w-lg">
          <div><b className="mono text-2xl text-white">{events.length}</b><span className="block text-xs text-gray-500 mt-0.5">Kegiatan Aktif</span></div>
          <div><b className="mono text-2xl text-blue-400">{orgs.length}</b><span className="block text-xs text-gray-500 mt-0.5">Ormawa & UKM</span></div>
          <div><b className="mono text-2xl text-amber-300">24/7</b><span className="block text-xs text-gray-500 mt-0.5">Asisten AI</span></div>
        </div>
      </div>
      {feat && <div className="lg:col-span-5 anim-up d-2">
        <div className="glass shine card-hover overflow-hidden border-blue-400/30">
          {feat.poster && <img src={feat.poster} alt={"Poster " + feat.judul} className="w-full h-52 object-cover border-b border-white/10" />}
          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center"><Badge c="#1856FF">Acara Terbaru</Badge><span className="mono text-xs text-blue-300 font-bold">{feat.org}</span></div>
            <div><h2 className="text-xl font-extrabold leading-snug">{feat.judul}</h2><p className="text-sm text-gray-500 mt-1.5 line-clamp-2">{feat.desk}</p></div>
            <div className="flex flex-wrap gap-3 text-xs text-gray-500 mono">
              <span className="inline-flex items-center gap-1"><Calendar size={14} className="text-blue-400" /> {feat.tgl}</span>
              <span className="inline-flex items-center gap-1"><MapPin size={14} className="text-blue-400" /> {feat.lokasi}</span>
              <span className="inline-flex items-center gap-1"><Award size={14} className="text-amber-300" /> {feat.skp} SKP</span>
            </div>
            <Bar e={feat} />
            <div className="flex justify-between items-center pt-2 border-t border-white/10"><b className="mono text-xl text-blue-300">{rp(feat.biaya)}</b><button className="btn pri" onClick={() => open(feat.id)}>Ikuti Acara</button></div>
          </div>
        </div>
      </div>}
    </section>

    <section className="grid md:grid-cols-3 gap-4">{[[Users, "Satu Pintu Semua Ormawa & UKM", "Himpunan, BEM, dan UKM dalam satu katalog terpusat."], [MessageCircle, "AI Chatbot FAQ 24/7", "Tanya biaya, jadwal, dan syarat kapan saja secara instan."], [Ticket, "E-Ticket Digital Instan", "Acara gratis langsung terbit, berbayar otomatis setelah verifikasi."]].map(([I, t, d], idx) => <div key={t} className={`glass card-hover p-6 anim-up d-${idx + 1}`}><div className="w-11 h-11 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center"><I size={22} className="text-blue-400" /></div><h2 className="font-bold text-lg mt-4">{t}</h2><p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{d}</p></div>)}</section>

    {near.length > 0 && <section className="glass p-6 anim-up d-3">
      <div className="flex justify-between items-center mb-3"><h2 className="text-xl font-bold">Baru saja dirilis</h2><span className="text-xs mono text-gray-500">Klik untuk detail</span></div>
      {near.map((e) => <button key={e.id} className="w-full flex flex-wrap justify-between items-center gap-3 text-left py-3.5 px-3 rounded-xl hover:bg-white/10 transition-all border-b border-white/10" onClick={() => open(e.id)}>
        <span className="flex items-center gap-3">
          {e.poster && <img src={e.poster} alt="" className="w-11 h-14 object-cover rounded-lg shrink-0 border border-white/15" />}
          <span><b className="block text-base">{e.judul}</b><span className="text-sm text-gray-600">{e.org} • {e.lokasi}</span></span>
        </span>
        <span className="mono text-sm text-right"><span className="block">{e.tgl}</span><span className="text-blue-400 font-bold">{rp(e.biaya)}</span></span>
      </button>)}
      <button className="btn sec mt-5" onClick={() => go("home")}>Lihat semua kegiatan <ArrowRight size={15} /></button>
    </section>}
  </div>;
}

function Login({ login }) {
  const [baru, setBaru] = useState(false), [d, setD] = useState({ nama: "", nim: "", pw: "" }), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value }), enter = (e) => e.key === "Enter" && submit();

  const submit = async () => {
    const nim = d.nim.trim().toUpperCase();
    if (!nim || d.pw.length < 6 || (baru && !d.nama.trim())) return setErr("Lengkapi data. Kata sandi minimal 6 karakter.");
    setBusy(true); setErr("");
    try {
      const path = baru ? "/auth/mahasiswa/register" : "/auth/mahasiswa/login";
      const res = await api(path, { method: "POST", body: JSON.stringify({ nim, nama: d.nama, password: d.pw }) });
      login(res.token, res.user);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return <div className="glass max-w-md mx-auto mt-8 p-6 space-y-4 anim-up"><h1 className="text-2xl font-extrabold">Masuk Akun</h1>
    <div className="grid grid-cols-2 gap-2">{[[false, "Masuk"], [true, "Daftar"]].map(([v, l]) => <button key={l} aria-pressed={baru === v} className={"btn " + (baru === v ? "pri" : "sec")} onClick={() => { setBaru(v); setErr(""); }}>{l}</button>)}</div>
    {baru && <Field label="Nama lengkap" value={d.nama} onChange={set("nama")} onKeyDown={enter} />}
    <Field label="NIM" value={d.nim} onChange={set("nim")} onKeyDown={enter} /><Field label="Kata Sandi" type="password" value={d.pw} onChange={set("pw")} onKeyDown={enter} />
    {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
    <button className="btn pri w-full" disabled={busy} onClick={submit}>{busy ? "Menghubungkan DB..." : baru ? "Daftar & Simpan ke DB" : "Masuk"}</button>
    <button className="btn sec w-full" disabled={busy} onClick={async () => {
      setBusy(true);
      try { const res = await api("/auth/mahasiswa/login", { method: "POST", body: JSON.stringify({ nim: "A11.2024.15801", password: "demo123" }) }); login(res.token, res.user); }
      catch (e) { setErr(e.message); } finally { setBusy(false); }
    }}>Masuk Demo Mahasiswa</button></div>;
}

function Portal({ login, orgs }) {
  const [mode, setMode] = useState("org"), [d, setD] = useState({ org: "", jenis: "Himpunan", email: "", pw: "" }), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value }), enter = (e) => e.key === "Enter" && submit();

  const submit = async () => {
    const email = d.email.trim().toLowerCase(), nama = d.org.trim();
    if (!/^\S+@\S+\.\S+$/.test(email) || d.pw.length < 6) return setMsg("Isi email valid dan kata sandi minimal 6 karakter.");
    setBusy(true); setMsg("");
    try {
      if (mode === "baru") {
        const res = await api("/auth/admin/register-ormawa", {
          method: "POST",
          body: JSON.stringify({ nama_ormawa: nama, kategori: { Himpunan: H, BEM: B, UKM: "UKM Lainnya" }[d.jenis], email_admin: email, password: d.pw })
        });
        setMsg(res.message);
      } else {
        const res = await api("/auth/admin/login", { method: "POST", body: JSON.stringify({ email, password: d.pw }) });
        login(res.token, res.user);
      }
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };

  return <div className="glass max-w-md mx-auto mt-8 p-6 space-y-4 anim-up"><h1 className="text-2xl font-extrabold">Portal Panitia & Pengelola Database</h1>
    <div className="flex flex-wrap gap-2">{[["org", "Admin Ormawa/UKM"], ["super", "Superadmin Kampus"], ["baru", "Ajukan Ormawa/UKM"]].map(([k, l]) => <button key={k} aria-pressed={mode === k} className={"btn " + (mode === k ? "pri" : "sec")} onClick={() => { setMode(k); setMsg(""); }}>{l}</button>)}</div>
    {mode === "baru" && <><Field label="Nama Ormawa/UKM" value={d.org} onChange={set("org")} onKeyDown={enter} /><label className="block text-sm font-bold">Kategori Organisasi<select className="in mt-1.5" value={d.jenis} onChange={set("jenis")}>{["Himpunan", "BEM", "UKM"].map((o) => <option key={o}>{o}</option>)}</select></label></>}
    <Field label="Email" type="email" value={d.email} onChange={set("email")} onKeyDown={enter} /><Field label="Kata Sandi" type="password" value={d.pw} onChange={set("pw")} onKeyDown={enter} />
    {msg && <p role="status" className="text-sm">{msg}</p>}
    <button className="btn pri w-full" disabled={busy} onClick={submit}>{busy ? "Memproses..." : mode === "baru" ? "Kirim pengajuan ke DB" : "Masuk"}</button>
    {mode !== "baru" && <button className="btn sec w-full" disabled={busy} onClick={async () => {
      setBusy(true);
      try {
        const creds = mode === "super" ? { email: "superadmin@example.ac.id", password: "super123" } : { email: "panitia.hmti@example.ac.id", password: "demo123" };
        const res = await api("/auth/admin/login", { method: "POST", body: JSON.stringify(creds) });
        login(res.token, res.user);
      } catch (e) { setMsg(e.message); } finally { setBusy(false); }
    }}>{mode === "super" ? "Demo Superadmin" : "Demo Admin HMTI"}</button>}</div>;
}