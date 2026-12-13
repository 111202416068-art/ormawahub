# ORMAWAHUB

Portal Kegiatan Ormawa & UKM Terpadu dengan E-Ticket QR Instan dan AI Chatbot FAQ 24/7.

## Fitur Utama

* **Katalog Kegiatan Terpadu:** Pencarian dan filter kegiatan dari Himpunan, BEM Fakultas, maupun UKM lengkap dengan indikator sisa kuota dan poin SKP.
* **Pendaftaran & E-Ticket QR Instan:** Pendaftaran dua langkah untuk mahasiswa dengan penerbitan E-Ticket digital otomatis (langsung terbit untuk acara gratis, atau setelah verifikasi bukti bayar untuk acara berbayar).
* **AI Chatbot FAQ 24/7:** Asisten virtual berbasis *knowledge base* yang menjawab pertanyaan seputar biaya, jadwal, lokasi, dan syarat acara, serta meneruskan pertanyaan baru ke Admin Humas.
* **Portal Panitia & Superadmin:** Dashboard pengelolaan kegiatan, verifikasi bukti pembayaran, manajemen FAQ chatbot, persetujuan Ormawa/UKM baru, hingga ekspor rekap pendaftar ke format CSV.

## Teknologi yang Digunakan

* **Frontend:** React, Vite, Tailwind CSS, Lucide Icons
* **Backend:** Node.js, Express.js, Prisma ORM
* **Database:** PostgreSQL, Adminer
* **Deployment / Container:** Docker & Docker Compose

## Cara Menjalankan Proyek (Docker)

1. Salin konfigurasi environment:
   ```bash
       cp .env.example .env
2. Jalankan seluruh layanan dengan Docker Compose:
   docker-compose up -d --build
3. Akses aplikasi melalui browser:
   - Frontend Web: http://localhost:5173
   - Backend API: http://localhost:4000
   - Database Adminer: http://localhost:8081

## Akun Demo
   - Mahasiswa: NIM A11.2024.15801 | Sandi demo123
   - Admin HMTI: Email panitia.hmti@example.ac.id | Sandi demo123
   - Superadmin Kampus: Email superadmin@example.ac.id | Sandi super123

Conversation with Gemini
gini kah tampilannya 
Ya, benar! Aplikasinya sudah berhasil jalan di http://localhost:5173/, lengkap dengan latar gelap glassmorphism, menu navigasi atas, kartu fitur, dan daftar Acara terdekat.

Satu detail kecil yang terlihat di tampilanmu: tombol Portal Ormawa & UKM, Beranda, Tiket, dan Chatbot di navbar atas terlihat berwarna putih terang (sedangkan di versi pratinjau Claude transparan gelap). Itu terjadi karena file frontend/src/index.css masih memuat aturan preflight Tailwind (button { background-color: transparent }) atau urutan specificity CSS-nya sedikit tertimpa.

Kalau ingin tombol navigasinya ikut transparan kaca persis seperti di pratinjau Claude:

Buka frontend/src/PortalOrmawa.jsx di VS Code.

Pada bagian <nav ...> di baris sekitar 148, ganti className={"btn " + ...} menjadi:

JavaScript
<button className="btn sec mr-auto" onClick={() => go("landing")}>Portal<span className="hidden md:inline">Ormawa & UKM</span></button>
{nav.map(([id, label, I]) => <button key={id} className={"btn " + (page === id ? "pri" : "sec")} aria-current={page === id ? "page" : undefined} onClick={() => go(id)}><I size={16} /><span className="hidden sm:inline">{label}</span></button>)}
Simpan (Ctrl + S), lalu salin ke container (docker cp ./frontend/src/PortalOrmawa.jsx ormawa_frontend:/app/src/PortalOrmawa.jsx).

Sekarang semua fitur sudah bisa langsung kamu coba klik—mulai dari Jelajahi Kegiatan, Masuk Akun (pakai tombol Masuk Demo Mahasiswa), Tanya AI, sampai Portal Panitia (/admin) di bagian bawah halaman!

import React, { useState, useEffect, useRef } from "react";
import { Home, Ticket, MessageCircle, Bookmark, Shield, Search, X, Upload, Copy, Check, LayoutDashboard, Users, Calendar, Send, Trash2, Pencil, Download } from "lucide-react";

const CSS = `@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700;800&family=JetBrains+Mono:wght@500;700&display=swap');
.app{font-family:'Plus Jakarta Sans',sans-serif;color:#0F172A;min-height:100vh;background:radial-gradient(at 8% 8%,rgba(219,234,254,.95),transparent 45%),radial-gradient(at 92% 18%,rgba(224,231,255,.9),transparent 45%),radial-gradient(at 60% 95%,rgba(254,243,199,.75),transparent 45%),#F8FAFC;background-attachment:fixed}
.mono{font-family:'JetBrains Mono',monospace;font-variant-numeric:tabular-nums}
.glass{background:rgba(255,255,255,.72);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.75);box-shadow:0 8px 24px rgba(15,23,42,.06);border-radius:1rem}
.dark{background:rgba(15,23,42,.92);backdrop-filter:blur(20px);color:#fff}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 16px;border-radius:12px;font-weight:700;font-size:14px;transition:transform .12s,background .2s}
.btn:active{transform:scale(.98)} .btn:disabled{opacity:.45;cursor:not-allowed}
.pri{background:#1856FF;color:#fff}.pri:hover{background:#0F45D6}
.sec{background:rgba(255,255,255,.8);border:1px solid #CBD5E1;color:#0F172A}.sec:hover{background:#fff}
.in{width:100%;min-height:44px;padding:8px 12px;border-radius:12px;border:1px solid #CBD5E1;background:rgba(255,255,255,.85);color:#0F172A}
.app :focus-visible{outline:3px solid #1856FF;outline-offset:2px}
.shine{position:relative;overflow:hidden}.shine:after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.7) 50%,transparent 60%);transform:translateX(-100%);transition:transform .9s;pointer-events:none}.shine:hover:after{transform:translateX(100%)}
.app{color:#E6EAF5;background:radial-gradient(at 12% 10%,rgba(24,86,255,.55),transparent 42%),radial-gradient(at 88% 25%,rgba(99,102,241,.45),transparent 42%),radial-gradient(at 55% 92%,rgba(245,158,11,.30),transparent 45%),#070B19;background-attachment:fixed}
.glass{background:rgba(255,255,255,.07);backdrop-filter:blur(40px) saturate(150%);-webkit-backdrop-filter:blur(40px) saturate(150%);border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 12px 32px rgba(0,0,0,.3)}
.dark{background:rgba(10,15,34,.65)}
.sec,.sec:hover{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.22);color:#fff}.sec:hover{background:rgba(255,255,255,.17)}
.in{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.25);color:#fff}.in::placeholder,.app input::placeholder{color:#A9B4CE}.app option{color:#0F172A}
.app .text-gray-500,.app .text-gray-600{color:#A9B4CE}.app .bg-white:not(svg){background:rgba(255,255,255,.13)}.app .bg-blue-50{background:rgba(24,86,255,.3)}.app .bg-gray-200{background:rgba(255,255,255,.15)}
.app :focus-visible{outline-color:#8FB0FF}.shine:after{background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.16) 50%,transparent 60%)}
@media(prefers-reduced-motion:reduce){.app *{animation:none!important;transition:none!important}}`;

const ev = (id, judul, org, kat, tgl, lokasi, biaya, kuota, terisi, skp, dress, syarat, desk, rundown) =>
  ({ id, judul, org, kat, tgl, lokasi, biaya, kuota, terisi, skp, dress, syarat, desk, rundown });
const H = "Himpunan", B = "BEM Fakultas", S = "UKM Seni & Olahraga", R = "UKM Penalaran & Riset";
const EVENTS = [
  ev(1, "Workshop UI/UX: dari Riset ke Prototipe", "HMTI", H, "2027-01-16", "Lab Komputer D.2", 35000, 60, 52, 2, "Kemeja bebas rapi", "Mahasiswa aktif, membawa laptop", "Latihan merancang aplikasi kampus, dari wawancara pengguna sampai prototipe.", ["08.30 Registrasi", "09.00 Riset pengguna", "13.00 Prototipe & kritik desain"]),
  ev(2, "Seminar Kepemimpinan Mahasiswa", "BEM Fakultas", B, "2027-01-23", "Aula Gedung H Lt. 7", 0, 200, 126, 2, "Almamater", "Mahasiswa aktif semua prodi", "Diskusi mengelola organisasi dan konflik tim bersama alumni.", ["08.00 Registrasi", "09.00 Seminar", "11.00 Tanya jawab"]),
  ev(3, "Klinik Aransemen & Panggung Akustik", "UKM Musik", S, "2027-02-06", "Studio UKM", 20000, 40, 40, 1, "Bebas sopan", "Bisa memainkan alat musik atau bernyanyi", "Belajar aransemen lalu tampil di panggung kecil.", ["13.00 Klinik", "16.00 Panggung"]),
  ev(4, "Diklat Dasar Navigasi Darat", "UKM Mapala", S, "2027-02-13", "Basecamp Mapala", 75000, 30, 18, 3, "Pakaian lapangan, sepatu gunung", "Surat sehat", "Membaca peta, kompas, dan keselamatan lapangan.", ["06.00 Berangkat", "08.00 Materi", "13.00 Praktik"]),
  ev(5, "Kelas Penulisan Proposal PKM", "UKM Riset", R, "2027-01-30", "Ruang E.3.1", 0, 80, 71, 2, "Kemeja", "Membawa ide awal penelitian", "Menyusun latar belakang, metode, dan anggaran PKM.", ["09.00 Materi", "11.00 Bedah proposal"]),
];
const ORGS = [["HMTI", H], ["BEM Fakultas", B], ["UKM Musik", S], ["UKM Mapala", S], ["UKM Riset", R]].map(([nama, kat]) => ({ nama, kat }));
const rapi = (t) => t.trim().replace(/\s+/g, " ");
const cariOrg = (orgs, t) => orgs.find((o) => o.nama.toLowerCase() === rapi(t).toLowerCase());
const AKUN = ORGS.map((o) => ({ org: o.nama, kat: o.kat, email: `panitia.${o.nama.toLowerCase().replace(/\W/g, "")}@example.ac.id`, pw: "demo123", status: "Disetujui" })).concat({ org: "UKM Fotografi", kat: "UKM Lainnya", email: "panitia.foto@example.ac.id", pw: "demo123", status: "Menunggu" });
const SUPER = { role: "admin", super: true, org: "Semua", email: "superadmin@example.ac.id", nama: "Superadmin Kampus" };
const MHS = { nim: "A11.2024.15801", nama: "Lail", pw: "demo123" };
const FAQS = [
  { id: 1, q: "Bagaimana cara mendaftar kegiatan?", keys: "daftar pendaftaran registrasi", a: "Pilih kegiatan, tekan Daftar Sekarang, lalu isi data diri." },
  { id: 2, q: "Bagaimana cara bayar?", keys: "bayar pembayaran transfer qris rekening", a: "Transfer ke rekening bendahara atau QRIS, lalu unggah bukti bayar." },
  { id: 3, q: "Kapan e-ticket terbit?", keys: "tiket eticket terbit verifikasi", a: "Kegiatan gratis langsung terbit. Kegiatan berbayar aktif setelah panitia memverifikasi bukti bayar." },
  { id: 4, q: "Apakah ada sertifikat dan SKP?", keys: "sertifikat skp poin", a: "Ya. E-sertifikat dan poin SKP diberikan kepada peserta yang hadir." },
];
const reg = (kode, eventId, nama, nim, status, mine) => ({ kode, eventId, nama, nim, prodi: "Teknik Informatika", angkatan: "2024", email: nim.replace(/\./g, "") + "@mhs.example.ac.id", wa: "081200000000", status, mine, bukti: status === "Menunggu verifikasi" ? { name: "bukti-transfer.jpg", size: 184320 } : null });
const REGS = [
  reg("ORMAWA-2026-0842", 2, "Lail", "A11.2024.15801", "Terverifikasi", true),
  reg("ORMAWA-2026-0840", 1, "Nadia Rahmawati", "A11.2024.15644", "Menunggu verifikasi"),
  reg("ORMAWA-2026-0841", 4, "Bagas Prasetyo", "A11.2023.14992", "Menunggu verifikasi"),
];
const rp = (n) => (n ? "Rp" + n.toLocaleString("id-ID") : "Gratis");
const tg = (d) => new Date(d + "T00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
const sisa = (e) => e.kuota - e.terisi;
const statusKuota = (e) => (sisa(e) <= 0 ? ["Ditutup", "#EA2143"] : sisa(e) / e.kuota <= 0.15 ? ["Hampir penuh", "#E89558"] : ["Dibuka", "#07CA6B"]);
const STOP = "apa apakah bagaimana cara kapan yang di ke dan atau untuk saya kah ada bisa ini itu dengan dari".split(" ");
const words = (t) => t.toLowerCase().replace(/e-/g, "e").split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.includes(w));

function answer(text, faqs, e) {
  const w = words(text);
  const has = (...k) => k.some((x) => w.includes(x));
  if (e) {
    if (has("biaya", "harga", "htm")) return `Biaya ${e.judul}: ${rp(e.biaya)}.`;
    if (has("kuota", "sisa", "penuh")) return `Sisa kuota ${sisa(e)} dari ${e.kuota}.`;
    if (has("jadwal", "tanggal", "lokasi", "dimana", "tempat")) return `${tg(e.tgl)} di ${e.lokasi}.`;
    if (has("dresscode", "pakaian", "syarat")) return `Dresscode: ${e.dress}. Syarat: ${e.syarat}.`;
    if (has("skp", "sertifikat")) return `Peserta mendapat ${e.skp} poin SKP dan e-sertifikat.`;
  }
  const pool = faqs.filter((f) => !f.org || (e ? f.org === e.org : text.toLowerCase().includes(f.org.toLowerCase())));
  const best = pool.map((f) => [words(f.q + " " + f.keys).filter((k, i, a) => a.indexOf(k) === i && w.includes(k)).length, f]).sort((a, b) => b[0] - a[0])[0];
  return best && best[0] > 0 ? best[1].a : null;
}

const Badge = ({ c, children }) => <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full" style={{ background: c + "22", border: `1px solid ${c}` }}><span className="w-2 h-2 rounded-full" style={{ background: c }} />{children}</span>;
const Bar = ({ e }) => <div><div className="flex justify-between text-xs mb-1"><span>Sisa kuota</span><span className="mono">{sisa(e)}/{e.kuota}</span></div><div className="h-2 rounded-full bg-gray-200 overflow-hidden"><div className="h-full" style={{ width: (e.terisi / e.kuota) * 100 + "%", background: statusKuota(e)[1], transition: "width .5s" }} /></div></div>;
const Empty = ({ title, text, label, onClick }) => <div className="glass p-8 text-center"><p className="font-bold">{title}</p><p className="text-sm text-gray-600 mb-4">{text}</p>{label && <button className="btn pri" onClick={onClick}>{label}</button>}</div>;
const Field = ({ label, error, ...p }) => <label className="block text-sm font-bold">{label}<input className="in mt-1 font-normal" aria-invalid={!!error} {...p} />{error && <span className="text-xs font-normal" style={{ color: "#FF8FA3" }}>{error}</span>}</label>;

function QR({ code }) {
  let h = 7;
  for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const finder = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  const cells = [];
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    h = (h * 1103515245 + 12345) >>> 0;
    if (!finder(x, y) && (h >> 16) & 1) cells.push(<rect key={x + "-" + y} x={x} y={y} width="1" height="1" />);
  }
  return <svg viewBox="-1 -1 23 23" className="w-32 h-32 bg-white rounded-lg" role="img" aria-label={"QR simulasi " + code}>{cells}{[[0, 0], [14, 0], [0, 14]].map(([x, y]) => <g key={x + "" + y}><rect x={x + .5} y={y + .5} width="6" height="6" fill="none" stroke="#0F172A" /><rect x={x + 2} y={y + 2} width="3" height="3" /></g>)}</svg>;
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
  return <div className="flex flex-col h-full gap-2">
    {ctx && <div className="flex justify-between items-center text-xs p-2 rounded-lg bg-blue-50">Membahas: {ctx.judul}<button aria-label="Hapus konteks acara" onClick={clearCtx}><X size={16} /></button></div>}
    <div className="flex-1 overflow-y-auto space-y-2" aria-live="polite">
      {msgs.map((m, i) => m.fallback ? <div key={i} className="glass p-3 text-sm"><p className="font-bold">Informasi belum tersedia di Knowledge Base</p><button className="btn sec mt-2" disabled={m.sent} onClick={() => forward(i)}>{m.sent ? "Sudah diteruskan" : "Teruskan ke Admin Humas"}</button></div>
        : <div key={i} className={"flex " + (m.me ? "justify-end" : "")}><p className={"text-sm px-3 py-2 rounded-2xl " + (m.me ? "pri" : "bg-white")} style={{ maxWidth: "85%" }}>{m.text}</p></div>)}
      {typing && <p className="text-sm text-gray-500 animate-pulse">Asisten sedang mengetik…</p>}
      <div ref={end} />
    </div>
    <div className="flex gap-2 overflow-x-auto">{(ctx ? ["Berapa biaya?", "Sisa kuota?", "Jadwal dan lokasi?", "Dresscode?"] : ["Cara mendaftar?", "Cara bayar?", "Kapan tiket terbit?"]).map((q) => <button key={q} className="btn sec whitespace-nowrap" onClick={() => send(q)}>{q}</button>)}</div>
    <div className="flex gap-2"><input className="in" aria-label="Pertanyaan" placeholder="Tulis pertanyaan…" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(t)} /><button className="btn pri" aria-label="Kirim" onClick={() => send(t)}><Send size={16} /></button></div>
  </div>;
}

export default function App() {
  const [events, setEvents] = useState(EVENTS), [regs, setRegs] = useState(REGS), [faqs, setFaqs] = useState(FAQS);
  const [queue, setQueue] = useState([{ id: 1, q: "Apakah tersedia lahan parkir untuk peserta?", org: "HMTI" }]);
  const [accounts, setAccounts] = useState(AKUN), [students, setStudents] = useState([MHS]);
  const [user, setUser] = useState(null), [next, setNext] = useState(null), [page, setPage] = useState("landing"), [tab, setTab] = useState("dash");
  const [sel, setSel] = useState(1), [kode, setKode] = useState(null), [saved, setSaved] = useState([]);
  const [q, setQ] = useState(""), [kat, setKat] = useState("Semua"), [onlySaved, setOnlySaved] = useState(false), [loading, setLoading] = useState(true);
  const [msgs, setMsgs] = useState([{ text: "Halo! Tanyakan apa saja soal kegiatan Ormawa & UKM." }]);
  const [typing, setTyping] = useState(false), [ctx, setCtx] = useState(null), [float, setFloat] = useState(false), [toast, setToast] = useState("");
  const counter = useRef(843);
  const [orgs, setOrgs] = useState(ORGS);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 3000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { const f = (e) => e.key === "Escape" && setFloat(false); window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, []);
  const event = events.find((e) => e.id === sel);
  const ctxEvent = events.find((e) => e.id === ctx);
  const go = (p, u = user) => {
    const need = p === "admin" ? "admin" : ["tiket", "daftar", "bayar"].includes(p) ? "mhs" : null;
    const blocked = need && u?.role !== need;
    if (blocked) setNext(p); else if (p === "login") setNext(null);
    setPage(blocked ? (need === "admin" ? "portal" : "login") : p); setFloat(false); window.scrollTo(0, 0);
  };
  const login = (u) => { setUser(u); setTab("dash"); go(u.role === "admin" ? "admin" : next && next !== "admin" ? next : "home", u); setNext(null); setToast("Berhasil masuk sebagai " + u.nama); };
  const logout = () => { setUser(null); setNext(null); setKode(null); setCtx(null); setMsgs((m) => m.slice(0, 1)); go("landing", null); setToast("Kamu sudah keluar"); };
  const who = user && <div className="flex items-center gap-2"><span className="text-xs text-right leading-tight"><b className="block">{user.nama}</b><span className="mono">{user.super ? "Semua data" : user.role === "admin" ? user.org : user.nim}</span></span><button className="btn sec" onClick={logout}>Keluar</button></div>;
  const ask = (text) => {
    setMsgs((m) => [...m, { me: true, text }]); setTyping(true);
    setTimeout(() => { const a = answer(text, faqs, ctxEvent); setMsgs((m) => [...m, a ? { text: a } : { fallback: true, org: ctxEvent?.org || null, q: (ctxEvent ? `[${ctxEvent.judul}] ` : "") + text }]); setTyping(false); }, 700);
  };
  const forward = (i) => {
    setQueue((x) => [...x, { id: Date.now(), q: msgs[i].q, org: msgs[i].org }]);
    setMsgs((m) => m.map((v, j) => (j === i ? { ...v, sent: true } : v)));
    setToast("Pertanyaan diteruskan ke Admin Humas");
  };
  const chat = <Chat msgs={msgs} ask={ask} forward={forward} typing={typing} ctx={ctxEvent} clearCtx={() => setCtx(null)} />;

  const register = (data) => {
    if (sisa(event) <= 0) return "Kuota sudah habis.";
    if (regs.some((r) => r.eventId === event.id && r.nim === data.nim)) return "NIM ini sudah terdaftar di kegiatan ini. Cek halaman Tiket.";
    const k = "ORMAWA-2026-" + String(counter.current++).padStart(4, "0");
    setRegs((r) => [{ ...data, kode: k, eventId: event.id, mine: true, bukti: null, status: event.biaya ? "Menunggu pembayaran" : "Terverifikasi" }, ...r]);
    setEvents((es) => es.map((e) => (e.id === event.id ? { ...e, terisi: e.terisi + 1 } : e)));
    setKode(k); go(event.biaya ? "bayar" : "tiket");
    setToast(event.biaya ? "Data tersimpan, lanjutkan pembayaran" : "E-Ticket terbit");
  };

  const list = events.filter((e) => (kat === "Semua" || e.kat === kat || e.org === kat) && (!onlySaved || saved.includes(e.id)) && (e.judul + e.org).toLowerCase().includes(q.toLowerCase()));
  const nav = [["home", "Beranda", Home], ["tiket", "Tiket", Ticket], ["chat", "Chatbot", MessageCircle]];

  return <div className="app"><style>{CSS}</style>
    {page === "admin" && user?.role === "admin" ? <Admin {...{ events, setEvents, regs, setRegs, faqs, setFaqs, queue, setQueue, tab, setTab, setToast, who, orgs, setOrgs, accounts, setAccounts, students }} sup={!!user.super} start={user.org} exit={() => go("home")} /> : <>
      <header className="sticky top-0 z-20 p-3"><nav className="glass max-w-6xl mx-auto p-2 flex flex-wrap items-center justify-end gap-1">
        <button className="btn mr-auto" onClick={() => go("landing")}>Portal<span className="hidden md:inline">Ormawa & UKM</span></button>
        {nav.map(([id, label, I]) => <button key={id} className={"btn " + (page === id ? "pri" : "")} aria-current={page === id ? "page" : undefined} onClick={() => go(id)}><I size={16} /><span className="hidden sm:inline">{label}</span></button>)}
        {user?.role === "admin" && <button className="btn sec" onClick={() => go("admin")}><Shield size={16} />Dashboard</button>}{who || <button className="btn sec" onClick={() => go("login")}>Masuk Akun</button>}
      </nav></header>
      <main className="max-w-6xl mx-auto px-4 pb-28">
        {page === "landing" && <Landing events={events} go={go} open={(id) => { setSel(id); go("detail"); }} />}
        {page === "login" && <Login login={login} students={students} setStudents={setStudents} />}
        {page === "portal" && <Portal login={login} accounts={accounts} setAccounts={setAccounts} orgs={orgs} />}
        {page === "home" && <>
          <section className="py-6 grid md:grid-cols-2 gap-4 items-end">
            <div><h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Temukan kegiatan kampus berikutnya</h1><p className="mt-2 text-gray-600"><b className="mono">{events.filter((e) => sisa(e) > 0).length}</b> acara aktif, <b className="mono">{events.reduce((n, e) => n + Math.max(0, sisa(e)), 0)}</b> kursi tersedia</p></div>
            <label className="glass flex items-center gap-2 px-3"><Search size={18} /><input className="w-full bg-transparent py-3" aria-label="Cari kegiatan" placeholder="Cari judul atau penyelenggara" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          </section>
          <div className="flex gap-2 overflow-x-auto pb-3">{["Semua", H, B, S, R, ...(events.some((e) => e.kat === "UKM Lainnya") ? ["UKM Lainnya"] : []), ...orgs.slice(ORGS.length).map((o) => o.nama)].map((k) => <button key={k} aria-pressed={kat === k} className={"btn whitespace-nowrap " + (kat === k ? "pri" : "sec")} onClick={() => setKat(k)}>{k}</button>)}<button aria-pressed={onlySaved} className={"btn whitespace-nowrap " + (onlySaved ? "pri" : "sec")} onClick={() => setOnlySaved(!onlySaved)}><Bookmark size={16} />Disimpan</button></div>
          {loading ? <div className="grid md:grid-cols-2 gap-4">{[1, 2, 3, 4].map((i) => <div key={i} className="glass h-48 animate-pulse" />)}</div>
            : !list.length ? <Empty title="Belum ada kegiatan yang cocok" text="Coba kata kunci lain atau hapus filter." label="Hapus filter" onClick={() => { setQ(""); setKat("Semua"); setOnlySaved(false); }} />
              : <div className="grid md:grid-cols-2 gap-4">{list.map((e, i) => <article key={e.id} className={"glass p-5 flex flex-col gap-3 " + (i === 0 ? "md:col-span-2" : "")}>
                <div className="flex justify-between items-center gap-2"><div className="flex gap-2 flex-wrap"><Badge c="#1856FF">{e.org}</Badge><Badge c={statusKuota(e)[1]}>{statusKuota(e)[0]}</Badge></div>
                  <button className="btn sec" aria-label="Simpan acara" aria-pressed={saved.includes(e.id)} onClick={() => setSaved((s) => (s.includes(e.id) ? s.filter((x) => x !== e.id) : [...s, e.id]))}><Bookmark size={16} fill={saved.includes(e.id) ? "#8FB0FF" : "none"} /></button></div>
                <h2 className="text-xl font-bold">{e.judul}</h2><p className="text-sm mono text-gray-600">{tg(e.tgl)} di {e.lokasi}</p><Bar e={e} />
                <div className="flex justify-between items-center mt-auto"><b className="mono">{rp(e.biaya)}</b><button className="btn sec" onClick={() => { setSel(e.id); go("detail"); }}>Lihat Detail</button></div>
              </article>)}</div>}
        </>}
        {page === "detail" && <div className="grid lg:grid-cols-3 gap-4">
          <article className="glass p-6 lg:col-span-2 space-y-4"><button className="btn sec" onClick={() => go("home")}>Kembali</button><h1 className="text-3xl font-extrabold tracking-tight">{event.judul}</h1><p>{event.desk}</p>
            <h2 className="font-bold">Rundown</h2><ul className="mono text-sm space-y-1">{event.rundown.map((r) => <li key={r}>{r}</li>)}</ul>
            <dl className="grid sm:grid-cols-2 gap-3 text-sm">{[["Penyelenggara", event.org], ["Jadwal", tg(event.tgl)], ["Lokasi", event.lokasi], ["Syarat peserta", event.syarat], ["Dresscode", event.dress], ["Benefit", event.skp + " poin SKP dan e-sertifikat"]].map(([a, b]) => <div key={a}><dt className="text-gray-500">{a}</dt><dd className="font-bold">{b}</dd></div>)}</dl></article>
          <aside className="glass p-5 space-y-3 self-start lg:sticky top-24"><b className="mono text-2xl block">{rp(event.biaya)}</b><Bar e={event} /><button className="btn pri w-full" disabled={sisa(event) <= 0} onClick={() => go("daftar")}>{sisa(event) <= 0 ? "Pendaftaran ditutup" : "Daftar Sekarang"}</button><button className="btn sec w-full" onClick={() => { setCtx(event.id); go("chat"); }}>Tanya AI Seputar Acara Ini</button></aside>
        </div>}
        {page === "daftar" && <Register user={user} e={event} submit={register} back={() => go("detail")} />}
        {page === "bayar" && <Pay r={regs.find((r) => r.kode === kode)} e={events.find((e) => e.id === regs.find((r) => r.kode === kode).eventId)} setToast={setToast} done={(bukti) => { setRegs((x) => x.map((r) => (r.kode === kode ? { ...r, bukti, status: "Menunggu verifikasi" } : r))); go("tiket"); setToast("Bukti terkirim, menunggu verifikasi"); }} />}
        {page === "tiket" && user && <div className="space-y-4 max-w-3xl mx-auto"><h1 className="text-2xl font-extrabold">Tiket Saya</h1>
          {!regs.some((r) => r.nim === user?.nim) && <Empty title="Belum ada tiket" text="Tiket muncul setelah kamu mendaftar." label="Lihat kegiatan" onClick={() => go("home")} />}
          {regs.filter((r) => r.nim === user?.nim).map((r) => { const e = events.find((x) => x.id === r.eventId), ok = r.status === "Terverifikasi"; return <article key={r.kode} className="glass shine">
            <div className="p-5"><Badge c={ok ? "#07CA6B" : "#E89558"}>{r.status}</Badge><h2 className="text-xl font-bold mt-2">{e.judul}</h2><p className="text-sm">{r.nama} ({r.nim})</p><p className="text-sm mono">{tg(e.tgl)} di {e.lokasi}</p></div>
            <div className="border-t-2 border-dashed border-gray-300 p-5 flex flex-wrap gap-4 items-center justify-between">{ok ? <QR code={r.kode} /> : <p className="text-sm">QR aktif setelah terverifikasi.</p>}<b className="mono">{r.kode}</b>
              {r.status === "Menunggu pembayaran" ? <button className="btn pri" onClick={() => { setKode(r.kode); go("bayar"); }}>Unggah bukti bayar</button> : <button className="btn sec" disabled={!ok} onClick={() => { save(r.kode + ".txt", `E-TICKET ${r.kode}\n${e.judul}\n${r.nama} (${r.nim})\n${tg(e.tgl)}, ${e.lokasi}`, "text/plain"); setToast("E-Ticket " + r.kode + " diunduh"); }}><Download size={16} />Unduh E-Ticket</button>}</div>
          </article>; })}</div>}
        {page === "chat" && <div className="glass p-4 max-w-3xl mx-auto" style={{ height: "72vh" }}>{chat}</div>}
      </main>
      <footer className="text-center text-xs text-gray-500 pb-24">Portal Kegiatan Ormawa & UKM Terpadu<br /><button className="underline py-3" onClick={() => go("portal")}>Portal Panitia (/admin)</button></footer>
      {page !== "chat" && <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
        {float && <div className="glass p-3" style={{ width: "min(360px,calc(100vw - 32px))", height: "min(480px,70vh)", background: "rgba(12,18,40,.88)" }}>{chat}</div>}
        <button className="btn pri shadow-lg" aria-expanded={float} onClick={() => setFloat(!float)}>{float ? <X size={18} /> : <MessageCircle size={18} />}{float ? "Tutup" : "Tanya AI"}</button></div>}
    </>}
    {toast && <div role="status" className="fixed top-20 left-4 right-4 sm:left-auto z-50 dark rounded-xl px-4 py-3 text-sm flex items-center gap-2"><Check size={16} />{toast}</div>}
  </div>;
}

function Register({ e, submit, back, user }) {
  const F = [["nama", "Nama lengkap *"], ["nim", "NIM *"], ["prodi", "Program studi *"], ["angkatan", "Angkatan *"], ["email", "Email *"], ["wa", "Nomor WhatsApp *"]];
  const [d, setD] = useState({ nama: user.nama.startsWith("Mahasiswa ") ? "" : user.nama, nim: user.nim, prodi: "", angkatan: "", email: "", wa: "" }), [seen, setSeen] = useState({}), [step, setStep] = useState(0), [err, setErr] = useState("");
  const bad = (k) => { const v = d[k].trim(); if (!v) return "Wajib diisi"; if (k === "email" && !/^\S+@\S+\.\S+$/.test(v)) return "Format email belum benar"; if (k === "wa" && !/^(\+62|62|0)8\d{7,12}$/.test(v)) return "Contoh: 081234567890"; if (k === "angkatan" && !/^20\d{2}$/.test(v)) return "Isi 4 digit tahun"; return ""; };
  const part = step ? F.slice(4) : F.slice(0, 4);
  const next = () => {
    setSeen((s) => ({ ...s, ...Object.fromEntries(part.map(([k]) => [k, true])) }));
    if (part.some(([k]) => bad(k))) return;
    if (!step) return setStep(1);
    setErr(submit(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.trim()]))) || "");
  };
  return <div className="grid lg:grid-cols-3 gap-4">
    <div className="glass p-6 lg:col-span-2 space-y-4"><h1 className="text-2xl font-extrabold">{step ? "Kontak" : "Data mahasiswa"}</h1><p className="text-sm text-gray-600">Langkah <span className="mono">{step + 1}/2</span></p>
      {part.map(([k, l]) => <Field key={k} label={l} value={d[k]} readOnly={k === "nim"} error={seen[k] && bad(k)} onChange={(x) => setD({ ...d, [k]: x.target.value })} onBlur={() => setSeen((s) => ({ ...s, [k]: true }))} />)}
      {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
      <div className="flex gap-2"><button className="btn sec" onClick={() => (step ? setStep(0) : back())}>Kembali</button><button className="btn pri" onClick={next}>{step ? (e.biaya ? "Lanjut ke pembayaran" : "Terbitkan E-Ticket") : "Lanjut"}</button></div></div>
    <aside className="glass p-5 self-start"><p className="text-sm text-gray-500">Nama di sertifikat</p><p className="text-2xl font-extrabold break-words">{d.nama || "Nama kamu"}</p><p className="mt-3 text-sm font-bold">{e.judul}</p><p className="mono">{rp(e.biaya)}</p></aside>
  </div>;
}

function Pay({ e, r, done, setToast }) {
  const [file, setFile] = useState(null), [err, setErr] = useState("");
  const pick = (f) => { if (!f) return; if (!/^(image\/|application\/pdf)/.test(f.type) || f.size > 5e6) { setFile(null); return setErr("Gunakan gambar atau PDF maksimal 5 MB, lalu pilih ulang."); } setErr(""); setFile(f); };
  const rek = "1234567890";
  return <div className="glass p-6 max-w-xl mx-auto space-y-4"><h1 className="text-2xl font-extrabold">Pembayaran</h1><p>{e.judul}<br /><b className="mono text-2xl">{rp(e.biaya)}</b></p>
    <div className="flex flex-wrap gap-4 items-center"><QR code={"QRIS" + r.kode} /><div><p className="text-sm">Bank contoh, a.n. Bendahara {e.org}</p><b className="mono text-lg">{rek}</b><br /><button className="btn sec" onClick={() => navigator.clipboard.writeText(rek).then(() => setToast("Nomor rekening disalin"), () => setToast("Gagal menyalin, salin manual"))}><Copy size={16} />Salin</button></div></div>
    <label className="block border-2 border-dashed border-gray-400 rounded-2xl p-6 text-center cursor-pointer" onDragOver={(x) => x.preventDefault()} onDrop={(x) => { x.preventDefault(); pick(x.dataTransfer.files[0]); }}><Upload className="mx-auto" />Seret bukti bayar ke sini atau pilih berkas<input type="file" accept="image/*,application/pdf" className="block mx-auto mt-2 text-sm" onChange={(x) => pick(x.target.files[0])} /></label>
    {file && <p className="mono text-sm break-all">{file.name} ({Math.ceil(file.size / 1024)} KB)</p>}{err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
    <button className="btn pri w-full" disabled={!file} onClick={() => done({ name: file.name, size: file.size, url: URL.createObjectURL(file), type: file.type })}>Kirim bukti bayar</button></div>;
}

function Admin({ events, setEvents, regs, setRegs, faqs, setFaqs, queue, setQueue, tab, setTab, setToast, exit, who, start, orgs, setOrgs, accounts, setAccounts, students, sup }) {
  const blankF = { q: "", keys: "", a: "" }, blankE = { judul: "", org: start === "Semua" ? "HMTI" : start, tgl: "", lokasi: "", biaya: 0, kuota: 50, desk: "" };
  const [org, setOrg] = useState(start), [f, setF] = useState(blankF), [g, setG] = useState(blankE), [s, setS] = useState(""), [proof, setProof] = useState(null), [del, setDel] = useState(null), [err, setErr] = useState("");
  const evs = events.filter((e) => org === "Semua" || e.org === org);
  const rows = regs.filter((r) => evs.some((e) => e.id === r.eventId));
  const shown = rows.filter((r) => (r.nama + r.nim + r.kode).toLowerCase().includes(s.toLowerCase()));
  const total = evs.reduce((n, e) => n + e.terisi, 0), wait = rows.filter((r) => r.status.startsWith("Menunggu")).length;
  const title = (id) => events.find((e) => e.id === id).judul;
  const saveFaq = () => {
    if (!f.q.trim() || !f.a.trim()) return setErr("Pertanyaan dan jawaban wajib diisi.");
    setFaqs((x) => (f.id ? x.map((v) => (v.id === f.id ? f : v)) : [...x, { ...f, org: sup ? f.org || null : start, id: Date.now() }]));
    if (f.from) setQueue((x) => x.filter((v) => v.id !== f.from));
    setF(blankF); setErr(""); setToast("FAQ tersimpan, chatbot diperbarui");
  };
  const saveEvent = () => {
    const old = events.find((e) => e.id === g.id), min = old ? old.terisi : 1;
    if (!g.judul.trim() || !g.tgl || !g.lokasi.trim() || +g.kuota < min || +g.biaya < 0) return setErr(`Lengkapi judul, tanggal, lokasi. Kuota minimal ${min}, biaya tidak boleh negatif.`);
    const kat = cariOrg(orgs, g.org).kat;
    const data = { skp: 1, dress: "Bebas sopan", syarat: "Mahasiswa aktif", rundown: ["Jadwal menyusul"], terisi: 0, ...g, kat, biaya: +g.biaya, kuota: +g.kuota };
    setEvents((x) => (g.id ? x.map((v) => (v.id === g.id ? data : v)) : [...x, { ...data, id: Date.now() }]));
    setG(blankE); setErr(""); setToast("Kegiatan tersimpan");
  };
  const csv = () => {
    const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const data = [["Kode", "Nama", "NIM", "Prodi", "Angkatan", "Email", "WhatsApp", "Kegiatan", "Status"], ...shown.map((r) => [r.kode, r.nama, r.nim, r.prodi, r.angkatan, r.email, r.wa, title(r.eventId), r.status])];
    save("rekap-pendaftar.csv", "\ufeff" + data.map((r) => r.map(cell).join(",")).join("\n"), "text/csv"); setToast("CSV diekspor");
  };
  return <div className="md:flex min-h-screen">
    <aside className="dark p-3 md:w-60 flex md:flex-col gap-2 overflow-x-auto">
      <strong className="p-2 hidden md:block">Portal Panitia</strong>
      {[["dash", "Dashboard & FAQ", LayoutDashboard], ["daftar", "Pendaftar & Pembayaran", Users], ["acara", "Kegiatan", Calendar], ...(sup ? [["db", "Persetujuan & Database", Shield]] : [])].map(([id, l, I]) => <button key={id} className={"btn whitespace-nowrap " + (tab === id ? "pri" : "")} onClick={() => { setTab(id); setErr(""); }}><I size={16} />{l}</button>)}
      <button className="btn sec md:mt-auto whitespace-nowrap" onClick={exit}>Lihat situs publik</button>
    </aside>
    <main className="flex-1 p-4 space-y-4 min-w-0">
      <div className="glass p-2 flex justify-between items-center gap-2"><b>{sup ? "Superadmin Kampus" : "Admin " + start}</b>{who}</div>
      {sup && <select className="in" style={{ maxWidth: 260 }} aria-label="Filter organisasi" value={org} onChange={(e) => setOrg(e.target.value)}>{["Semua", ...orgs.map((o) => o.nama)].map((o) => <option key={o} value={o}>{o === "Semua" ? "Semua Ormawa/UKM" : o}</option>)}</select>}
      <div className="glass grid grid-cols-2 lg:grid-cols-4">{[["Total pendaftar", total], ["Menunggu verifikasi", wait], ["Terverifikasi", total - wait], ["Sisa kuota", evs.reduce((n, e) => n + sisa(e), 0)]].map(([l, v]) => <div key={l} className="p-4"><p className="text-sm text-gray-600">{l}</p><b className="mono text-3xl">{v}</b></div>)}</div>
      {tab === "dash" && <div className="grid lg:grid-cols-3 gap-4">
        <section className="glass p-4 lg:col-span-2 space-y-2"><h2 className="font-bold">FAQ Knowledge Base</h2>
          <Field label="Pertanyaan" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /><Field label="Kata kunci" value={f.keys} onChange={(e) => setF({ ...f, keys: e.target.value })} /><Field label="Jawaban" value={f.a} onChange={(e) => setF({ ...f, a: e.target.value })} />
          {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}<button className="btn pri" onClick={saveFaq}>{f.id ? "Simpan perubahan" : "Tambah FAQ"}</button>{(f.id || f.from) && <button className="btn sec ml-2" onClick={() => setF(blankF)}>Batal</button>}
          <div className="overflow-x-auto"><table className="w-full text-sm"><tbody>{faqs.filter((x) => sup || x.org === start).map((x) => <tr key={x.id} className="border-t"><td className="py-2 pr-2"><b>{x.q}</b><br />{x.a}</td><td className="whitespace-nowrap text-right"><button className="btn" aria-label="Ubah FAQ" onClick={() => setF(x)}><Pencil size={16} /></button><button className="btn" aria-label="Hapus FAQ" onClick={() => (del === x.id ? setFaqs((v) => v.filter((y) => y.id !== x.id)) : setDel(x.id))}>{del === x.id ? "Yakin?" : <Trash2 size={16} />}</button></td></tr>)}</tbody></table></div>
          {!faqs.some((x) => sup || x.org === start) && <p className="text-sm">Belum ada FAQ. Isi formulir di atas untuk menambahkan.</p>}</section>
        <div className="space-y-4"><section className="glass p-4 space-y-2"><h2 className="font-bold">Belum Terjawab</h2>{!queue.some((x) => sup || x.org === start) && <p className="text-sm">Semua pertanyaan sudah ditindaklanjuti.</p>}{queue.filter((x) => sup || x.org === start).map((x) => <div key={x.id} className="text-sm border-t pt-2"><p>{x.q}</p><button className="btn sec mt-1" onClick={() => setF({ q: x.q, keys: "", a: "", from: x.id, org: x.org })}>Tindak lanjut</button></div>)}</section>
          <section className="glass p-4 space-y-3"><h2 className="font-bold">Kuota Kegiatan</h2>{evs.map((e) => <div key={e.id}><p className="text-sm">{e.judul}</p><Bar e={e} /></div>)}</section></div>
      </div>}
      {tab === "daftar" && <section className="glass p-4 space-y-3">
        <div className="flex flex-wrap gap-2"><input className="in flex-1" aria-label="Cari pendaftar" placeholder="Cari nama, NIM, atau kode" value={s} onChange={(e) => setS(e.target.value)} /><button className="btn sec" disabled={!shown.length} onClick={csv}>Ekspor CSV</button></div>
        {!shown.length ? <Empty title="Tidak ada pendaftar" text="Ubah pencarian atau filter organisasi." label="Reset" onClick={() => { setS(""); setOrg("Semua"); }} /> : <div className="overflow-x-auto"><table className="w-full text-sm whitespace-nowrap"><thead><tr className="text-left">{["Peserta", "Kegiatan", "Status", "Aksi"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{shown.map((r) => <tr key={r.kode} className="border-t"><td className="p-2"><b>{r.nama}</b><br /><span className="mono">{r.nim} / {r.kode}</span></td><td className="p-2">{title(r.eventId)}</td><td className="p-2">{r.status}</td><td className="p-2">{r.bukti && <button className="btn sec mr-2" onClick={() => setProof(r)}>Lihat bukti</button>}{!sup && r.status === "Menunggu verifikasi" && <button className="btn pri" onClick={() => { setRegs((x) => x.map((v) => (v.kode === r.kode ? { ...v, status: "Terverifikasi" } : v))); setToast("Terverifikasi, E-Ticket aktif"); }}>Verifikasi</button>}</td></tr>)}</tbody></table></div>}
        {proof && <div className="border-t pt-3"><p className="mono text-sm break-all">{proof.nama}: {proof.bukti.name} ({Math.ceil(proof.bukti.size / 1024)} KB)</p>{!proof.bukti.url ? <p className="text-sm">Data contoh, tidak ada berkas asli.</p> : proof.bukti.type === "application/pdf" ? <a className="underline" href={proof.bukti.url} target="_blank" rel="noreferrer">Buka PDF</a> : <img src={proof.bukti.url} alt="Bukti bayar" className="max-h-80" />}<button className="btn sec" onClick={() => setProof(null)}>Tutup</button></div>}
      </section>}
      {sup && tab === "db" && <section className="glass p-4 space-y-3"><h2 className="font-bold">Pengajuan Ormawa/UKM</h2>
        {!accounts.some((a) => a.status === "Menunggu") && <p className="text-sm">Tidak ada pengajuan yang menunggu.</p>}
        {accounts.filter((a) => a.status === "Menunggu").map((a) => <div key={a.org} className="flex flex-wrap justify-between items-center gap-2 text-sm"><span><b>{a.org}</b><br />{a.email}</span><span className="flex gap-2"><button className="btn pri" onClick={() => { setAccounts((x) => x.map((v) => (v.org === a.org ? { ...v, status: "Disetujui" } : v))); setOrgs((x) => [...x, { nama: a.org, kat: a.kat }]); setToast(a.org + " disetujui"); }}>Setujui</button><button className="btn sec" onClick={() => { setAccounts((x) => x.filter((v) => v.org !== a.org)); setToast("Pengajuan ditolak"); }}>Tolak</button></span></div>)}
        <h2 className="font-bold">Seluruh database</h2><p className="mono text-sm">Kegiatan: {events.length} | Pendaftaran: {regs.length} | FAQ: {faqs.length} | Akun mahasiswa: {students.length} | Akun panitia: {accounts.length}</p>
        <div className="overflow-x-auto"><table className="w-full text-sm whitespace-nowrap"><tbody>{accounts.map((a) => <tr key={a.org} className="border-t border-gray-600"><td className="py-2 pr-3">{a.org}</td><td className="pr-3">{a.email}</td><td>{a.status}</td></tr>)}</tbody></table></div></section>}
      {tab === "acara" && <div className="grid lg:grid-cols-2 gap-4">
        {!sup && <section className="glass p-4 space-y-2"><h2 className="font-bold">{g.id ? "Ubah kegiatan" : "Tambah kegiatan"}</h2>
          <p className="text-sm">Penyelenggara: <b>{start}</b></p>
          {[["judul", "Judul"], ["tgl", "Tanggal", "date"], ["lokasi", "Lokasi"], ["biaya", "Biaya (Rp)", "number"], ["kuota", "Kuota", "number"], ["desk", "Deskripsi"]].map(([k, l, t]) => <Field key={k} label={l} type={t || "text"} value={g[k]} onChange={(e) => setG({ ...g, [k]: e.target.value })} />)}
          {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}<button className="btn pri" onClick={saveEvent}>Simpan kegiatan</button>{g.id && <button className="btn sec ml-2" onClick={() => setG(blankE)}>Batal</button>}</section>}
        <section className="glass p-4 self-start">{!evs.length && <p className="text-sm">Belum ada kegiatan. Tambahkan lewat formulir Tambah kegiatan.</p>}{evs.map((e) => <div key={e.id} className="flex justify-between items-center gap-2 border-b py-2 text-sm"><span>{e.judul}</span>{sup ? <span>{e.org}</span> : <button className="btn sec" onClick={() => setG(e)}>Ubah</button>}</div>)}</section>
      </div>}
    </main>
  </div>;
}

function Landing({ events, go, open }) {
  const near = [...events].sort((a, b) => a.tgl.localeCompare(b.tgl)).slice(0, 3);
  return <div className="space-y-10 py-8">
    <section className="max-w-3xl py-8"><h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">Portal Kegiatan Ormawa & UKM Terpadu</h1>
      <p className="mt-4 text-lg text-gray-600">Daftar seminar dan lomba kampus di satu tempat, dengan asisten AI yang siap menjawab 24/7.</p>
      <div className="flex flex-wrap gap-3 mt-6"><button className="btn pri" onClick={() => go("home")}>Jelajahi Kegiatan</button><button className="btn sec" onClick={() => go("login")}>Masuk Akun</button></div></section>
    <section className="grid md:grid-cols-3 gap-4">{[[Users, "Satu Pintu Semua Ormawa & UKM", "Himpunan, BEM, dan UKM dalam satu katalog."], [MessageCircle, "AI Chatbot FAQ 24/7", "Tanya biaya, jadwal, dan syarat kapan saja."], [Ticket, "E-Ticket Digital Instan", "Acara gratis langsung terbit, berbayar setelah verifikasi."]].map(([I, t, d]) => <div key={t} className="glass p-5"><I size={24} /><h2 className="font-bold mt-3">{t}</h2><p className="text-sm text-gray-600 mt-1">{d}</p></div>)}</section>
    <section className="glass p-5"><h2 className="text-xl font-bold mb-2">Acara terdekat</h2>{near.map((e) => <button key={e.id} className="w-full flex flex-wrap justify-between gap-2 text-left py-3 border-b border-gray-600" onClick={() => open(e.id)}><span><b className="block">{e.judul}</b><span className="text-sm text-gray-600">{e.org}, {e.lokasi}</span></span><span className="mono text-sm">{tg(e.tgl)}<br />{rp(e.biaya)}</span></button>)}<button className="btn sec mt-4" onClick={() => go("home")}>Lihat semua kegiatan</button></section>
  </div>;
}

function Login({ login, students, setStudents }) {
  const [baru, setBaru] = useState(false), [d, setD] = useState({ nama: "", nim: "", pw: "" }), [err, setErr] = useState("");
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value }), enter = (e) => e.key === "Enter" && submit();
  const masuk = (u) => login({ role: "mhs", nim: u.nim, nama: u.nama });
  const submit = () => {
    const nim = d.nim.trim().toUpperCase(), ada = students.find((x) => x.nim === nim);
    if (!nim || d.pw.length < 6 || (baru && !d.nama.trim())) return setErr("Lengkapi data. Kata sandi minimal 6 karakter.");
    if (!baru) return ada && ada.pw === d.pw ? masuk(ada) : setErr("NIM atau kata sandi salah.");
    if (ada) return setErr("NIM sudah terdaftar. Silakan masuk.");
    const u = { nim, nama: d.nama.trim(), pw: d.pw };
    setStudents((x) => [...x, u]); masuk(u);
  };
  return <div className="glass max-w-md mx-auto mt-8 p-6 space-y-4"><h1 className="text-2xl font-extrabold">Masuk Akun</h1>
    <div className="grid grid-cols-2 gap-2">{[[false, "Masuk"], [true, "Daftar"]].map(([v, l]) => <button key={l} aria-pressed={baru === v} className={"btn " + (baru === v ? "pri" : "sec")} onClick={() => { setBaru(v); setErr(""); }}>{l}</button>)}</div>
    {baru && <Field label="Nama lengkap" value={d.nama} onChange={set("nama")} onKeyDown={enter} />}
    <Field label="NIM" value={d.nim} onChange={set("nim")} onKeyDown={enter} /><Field label="Kata Sandi" type="password" value={d.pw} onChange={set("pw")} onKeyDown={enter} />
    {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
    <button className="btn pri w-full" onClick={submit}>{baru ? "Daftar & Masuk" : "Masuk"}</button>
    <button className="btn sec w-full" onClick={() => masuk(MHS)}>Masuk Demo Mahasiswa</button></div>;
}

function Portal({ login, accounts, setAccounts, orgs }) {
  const [mode, setMode] = useState("org"), [d, setD] = useState({ org: "", jenis: "Himpunan", email: "", pw: "" }), [msg, setMsg] = useState("");
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value }), enter = (e) => e.key === "Enter" && submit();
  const masuk = (a) => login({ role: "admin", org: a.org, email: a.email, nama: "Panitia " + a.org });
  const submit = () => {
    const email = d.email.trim().toLowerCase(), nama = rapi(d.org);
    if (!/^\S+@\S+\.\S+$/.test(email) || d.pw.length < 6) return setMsg("Isi email valid dan kata sandi minimal 6 karakter.");
    if (mode === "super") return email === SUPER.email && d.pw === "super123" ? login(SUPER) : setMsg("Email atau kata sandi salah.");
    const ada = accounts.find((a) => a.org.toLowerCase() === nama.toLowerCase());
    if (mode === "org") {
      if (!ada || ada.email !== email || ada.pw !== d.pw) return setMsg("Organisasi, email, atau kata sandi salah.");
      return ada.status === "Disetujui" ? masuk(ada) : setMsg("Pengajuan masih menunggu persetujuan Superadmin.");
    }
    if (nama.length < 3 || nama.toLowerCase() === "semua") return setMsg("Nama Ormawa/UKM minimal 3 karakter.");
    if (ada || cariOrg(orgs, nama)) return setMsg("Organisasi sudah terdaftar atau sedang diajukan.");
    setAccounts((x) => [...x, { org: nama, kat: { Himpunan: H, BEM: B, UKM: "UKM Lainnya" }[d.jenis], email, pw: d.pw, status: "Menunggu" }]);
    setMsg("Pengajuan terkirim. Tunggu persetujuan Superadmin.");
  };
  return <div className="glass max-w-md mx-auto mt-8 p-6 space-y-4"><h1 className="text-2xl font-extrabold">Portal Panitia & Pengelola Database</h1>
    <div className="flex flex-wrap gap-2">{[["org", "Admin Ormawa/UKM"], ["super", "Superadmin Kampus"], ["baru", "Ajukan Ormawa/UKM"]].map(([k, l]) => <button key={k} aria-pressed={mode === k} className={"btn " + (mode === k ? "pri" : "sec")} onClick={() => { setMode(k); setMsg(""); }}>{l}</button>)}</div>
    {mode !== "super" && <><Field label="Nama Ormawa/UKM" list={mode === "org" ? "daftar-org" : undefined} autoComplete="off" value={d.org} onChange={set("org")} onKeyDown={enter} /><datalist id="daftar-org">{orgs.map((o) => <option key={o.nama} value={o.nama} />)}</datalist></>}
    {mode === "baru" && <label className="block text-sm font-bold">Kategori Organisasi<select className="in mt-1" value={d.jenis} onChange={set("jenis")}>{["Himpunan", "BEM", "UKM"].map((o) => <option key={o}>{o}</option>)}</select></label>}
    <Field label="Email" type="email" value={d.email} onChange={set("email")} onKeyDown={enter} /><Field label="Kata Sandi" type="password" value={d.pw} onChange={set("pw")} onKeyDown={enter} />
    {msg && <p role="status" className="text-sm">{msg}</p>}
    <button className="btn pri w-full" onClick={submit}>{mode === "baru" ? "Kirim pengajuan" : "Masuk"}</button>
    {mode !== "baru" && <button className="btn sec w-full" onClick={() => (mode === "super" ? login(SUPER) : masuk(AKUN[0]))}>{mode === "super" ? "Demo Superadmin" : "Demo Admin HMTI"}</button>}</div>;
}

ini kamu rapiin aja sekalian yang mana soalnya itu tampilannya berantakan banget 
Tampilannya berantakan di bagian tombol dan efek kaca karena di CSS terdapat aturan .sec versi mode terang di bagian atas yang menimpa .sec mode gelap di bawahnya (akibat urutan selektor CSS), serta beberapa tombol navigasi di navbar belum memakai kelas sec sehingga tampil putih solid.

Berikut versi PortalOrmawa.jsx yang sudah dirapikan penuh (navbar kaca transparan sejajar, tidak ada tombol putih yang bertabrakan, spasi dan jarak antar-elemen lebih lega, serta import React sudah terpasang):

JavaScript
import React, { useState, useEffect, useRef } from "react";
import { Home, Ticket, MessageCircle, Bookmark, Shield, Search, X, Upload, Copy, Check, LayoutDashboard, Users, Calendar, Send, Trash2, Pencil, Download } from "lucide-react";

const CSS = `@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700;800&family=JetBrains+Mono:wght@500;700&display=swap');
.app{font-family:'Plus Jakarta Sans',sans-serif;color:#E6EAF5;min-height:100vh;background:radial-gradient(at 12% 10%,rgba(24,86,255,.55),transparent 42%),radial-gradient(at 88% 25%,rgba(99,102,241,.45),transparent 42%),radial-gradient(at 55% 92%,rgba(245,158,11,.30),transparent 45%),#070B19;background-attachment:fixed}
.mono{font-family:'JetBrains Mono',monospace;font-variant-numeric:tabular-nums}
.glass{background:rgba(255,255,255,.07);backdrop-filter:blur(32px) saturate(150%);-webkit-backdrop-filter:blur(32px) saturate(150%);border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 12px 32px rgba(0,0,0,.3);border-radius:1rem}
.dark{background:rgba(10,15,34,.85);backdrop-filter:blur(24px);color:#fff}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:0 16px;border-radius:12px;font-weight:700;font-size:14px;cursor:pointer;transition:transform .12s,background .2s,border-color .2s;background:transparent;color:#E6EAF5;border:1px solid transparent}
.btn:active{transform:scale(.98)} .btn:disabled{opacity:.45;cursor:not-allowed}
.pri{background:#1856FF!important;color:#fff!important;border-color:#3B71FF!important}.pri:hover{background:#0F45D6!important}
.sec{background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.2)!important;color:#fff!important}.sec:hover{background:rgba(255,255,255,.16)!important}
.ghost:hover{background:rgba(255,255,255,.08)}
.in{width:100%;min-height:44px;padding:8px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07);color:#fff}
.in::placeholder,.app input::placeholder{color:#A9B4CE}.app option{color:#0F172A}
.app :focus-visible{outline:2px solid #8FB0FF;outline-offset:2px}
.shine{position:relative;overflow:hidden}.shine:after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.16) 50%,transparent 60%);transform:translateX(-100%);transition:transform .9s;pointer-events:none}.shine:hover:after{transform:translateX(100%)}
.app .text-gray-500,.app .text-gray-600{color:#A9B4CE}
.app .bg-white:not(svg){background:rgba(255,255,255,.12)}
.app .bg-blue-50{background:rgba(24,86,255,.28)}
.app .bg-gray-200{background:rgba(255,255,255,.14)}
@media(prefers-reduced-motion:reduce){.app *{animation:none!important;transition:none!important}}`;

const ev = (id, judul, org, kat, tgl, lokasi, biaya, kuota, terisi, skp, dress, syarat, desk, rundown) =>
  ({ id, judul, org, kat, tgl, lokasi, biaya, kuota, terisi, skp, dress, syarat, desk, rundown });
const H = "Himpunan", B = "BEM Fakultas", S = "UKM Seni & Olahraga", R = "UKM Penalaran & Riset";
const EVENTS = [
  ev(1, "Workshop UI/UX: dari Riset ke Prototipe", "HMTI", H, "2027-01-16", "Lab Komputer D.2", 35000, 60, 52, 2, "Kemeja bebas rapi", "Mahasiswa aktif, membawa laptop", "Latihan merancang aplikasi kampus, dari wawancara pengguna sampai prototipe.", ["08.30 Registrasi", "09.00 Riset pengguna", "13.00 Prototipe & kritik desain"]),
  ev(2, "Seminar Kepemimpinan Mahasiswa", "BEM Fakultas", B, "2027-01-23", "Aula Gedung H Lt. 7", 0, 200, 126, 2, "Almamater", "Mahasiswa aktif semua prodi", "Diskusi mengelola organisasi dan konflik tim bersama alumni.", ["08.00 Registrasi", "09.00 Seminar", "11.00 Tanya jawab"]),
  ev(3, "Klinik Aransemen & Panggung Akustik", "UKM Musik", S, "2027-02-06", "Studio UKM", 20000, 40, 40, 1, "Bebas sopan", "Bisa memainkan alat musik atau bernyanyi", "Belajar aransemen lalu tampil di panggung kecil.", ["13.00 Klinik", "16.00 Panggung"]),
  ev(4, "Diklat Dasar Navigasi Darat", "UKM Mapala", S, "2027-02-13", "Basecamp Mapala", 75000, 30, 18, 3, "Pakaian lapangan, sepatu gunung", "Surat sehat", "Membaca peta, kompas, dan keselamatan lapangan.", ["06.00 Berangkat", "08.00 Materi", "13.00 Praktik"]),
  ev(5, "Kelas Penulisan Proposal PKM", "UKM Riset", R, "2027-01-30", "Ruang E.3.1", 0, 80, 71, 2, "Kemeja", "Membawa ide awal penelitian", "Menyusun latar belakang, metode, dan anggaran PKM.", ["09.00 Materi", "11.00 Bedah proposal"]),
];
const ORGS = [["HMTI", H], ["BEM Fakultas", B], ["UKM Musik", S], ["UKM Mapala", S], ["UKM Riset", R]].map(([nama, kat]) => ({ nama, kat }));
const rapi = (t) => t.trim().replace(/\s+/g, " ");
const cariOrg = (orgs, t) => orgs.find((o) => o.nama.toLowerCase() === rapi(t).toLowerCase());
const AKUN = ORGS.map((o) => ({ org: o.nama, kat: o.kat, email: `panitia.${o.nama.toLowerCase().replace(/\W/g, "")}@example.ac.id`, pw: "demo123", status: "Disetujui" })).concat({ org: "UKM Fotografi", kat: "UKM Lainnya", email: "panitia.foto@example.ac.id", pw: "demo123", status: "Menunggu" });
const SUPER = { role: "admin", super: true, org: "Semua", email: "superadmin@example.ac.id", nama: "Superadmin Kampus" };
const MHS = { nim: "A11.2024.15801", nama: "Lail", pw: "demo123" };
const FAQS = [
  { id: 1, q: "Bagaimana cara mendaftar kegiatan?", keys: "daftar pendaftaran registrasi", a: "Pilih kegiatan, tekan Daftar Sekarang, lalu isi data diri." },
  { id: 2, q: "Bagaimana cara bayar?", keys: "bayar pembayaran transfer qris rekening", a: "Transfer ke rekening bendahara atau QRIS, lalu unggah bukti bayar." },
  { id: 3, q: "Kapan e-ticket terbit?", keys: "tiket eticket terbit verifikasi", a: "Kegiatan gratis langsung terbit. Kegiatan berbayar aktif setelah panitia memverifikasi bukti bayar." },
  { id: 4, q: "Apakah ada sertifikat dan SKP?", keys: "sertifikat skp poin", a: "Ya. E-sertifikat dan poin SKP diberikan kepada peserta yang hadir." },
];
const reg = (kode, eventId, nama, nim, status, mine) => ({ kode, eventId, nama, nim, prodi: "Teknik Informatika", angkatan: "2024", email: nim.replace(/\./g, "") + "@mhs.example.ac.id", wa: "081200000000", status, mine, bukti: status === "Menunggu verifikasi" ? { name: "bukti-transfer.jpg", size: 184320 } : null });
const REGS = [
  reg("ORMAWA-2026-0842", 2, "Lail", "A11.2024.15801", "Terverifikasi", true),
  reg("ORMAWA-2026-0840", 1, "Nadia Rahmawati", "A11.2024.15644", "Menunggu verifikasi"),
  reg("ORMAWA-2026-0841", 4, "Bagas Prasetyo", "A11.2023.14992", "Menunggu verifikasi"),
];
const rp = (n) => (n ? "Rp" + n.toLocaleString("id-ID") : "Gratis");
const tg = (d) => new Date(d + "T00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
const sisa = (e) => e.kuota - e.terisi;
const statusKuota = (e) => (sisa(e) <= 0 ? ["Ditutup", "#EA2143"] : sisa(e) / e.kuota <= 0.15 ? ["Hampir penuh", "#E89558"] : ["Dibuka", "#07CA6B"]);
const STOP = "apa apakah bagaimana cara kapan yang di ke dan atau untuk saya kah ada bisa ini itu dengan dari".split(" ");
const words = (t) => t.toLowerCase().replace(/e-/g, "e").split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.includes(w));

function answer(text, faqs, e) {
  const w = words(text);
  const has = (...k) => k.some((x) => w.includes(x));
  if (e) {
    if (has("biaya", "harga", "htm")) return `Biaya ${e.judul}: ${rp(e.biaya)}.`;
    if (has("kuota", "sisa", "penuh")) return `Sisa kuota ${sisa(e)} dari ${e.kuota}.`;
    if (has("jadwal", "tanggal", "lokasi", "dimana", "tempat")) return `${tg(e.tgl)} di ${e.lokasi}.`;
    if (has("dresscode", "pakaian", "syarat")) return `Dresscode: ${e.dress}. Syarat: ${e.syarat}.`;
    if (has("skp", "sertifikat")) return `Peserta mendapat ${e.skp} poin SKP dan e-sertifikat.`;
  }
  const pool = faqs.filter((f) => !f.org || (e ? f.org === e.org : text.toLowerCase().includes(f.org.toLowerCase())));
  const best = pool.map((f) => [words(f.q + " " + f.keys).filter((k, i, a) => a.indexOf(k) === i && w.includes(k)).length, f]).sort((a, b) => b[0] - a[0])[0];
  return best && best[0] > 0 ? best[1].a : null;
}

const Badge = ({ c, children }) => <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: c + "22", border: `1px solid ${c}` }}><span className="w-2 h-2 rounded-full" style={{ background: c }} />{children}</span>;
const Bar = ({ e }) => <div><div className="flex justify-between text-xs mb-1.5"><span>Sisa kuota</span><span className="mono">{sisa(e)}/{e.kuota}</span></div><div className="h-2 rounded-full bg-gray-200 overflow-hidden"><div className="h-full" style={{ width: (e.terisi / e.kuota) * 100 + "%", background: statusKuota(e)[1], transition: "width .5s" }} /></div></div>;
const Empty = ({ title, text, label, onClick }) => <div className="glass p-8 text-center"><p className="font-bold">{title}</p><p className="text-sm text-gray-600 mb-4">{text}</p>{label && <button className="btn pri" onClick={onClick}>{label}</button>}</div>;
const Field = ({ label, error, ...p }) => <label className="block text-sm font-bold">{label}<input className="in mt-1.5 font-normal" aria-invalid={!!error} {...p} />{error && <span className="text-xs font-normal block mt-1" style={{ color: "#FF8FA3" }}>{error}</span>}</label>;

function QR({ code }) {
  let h = 7;
  for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const finder = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  const cells = [];
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    h = (h * 1103515245 + 12345) >>> 0;
    if (!finder(x, y) && (h >> 16) & 1) cells.push(<rect key={x + "-" + y} x={x} y={y} width="1" height="1" />);
  }
  return <svg viewBox="-1 -1 23 23" className="w-32 h-32 bg-white rounded-xl p-1" role="img" aria-label={"QR simulasi " + code}>{cells}{[[0, 0], [14, 0], [0, 14]].map(([x, y]) => <g key={x + "" + y}><rect x={x + .5} y={y + .5} width="6" height="6" fill="none" stroke="#0F172A" /><rect x={x + 2} y={y + 2} width="3" height="3" /></g>)}</svg>;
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
      {msgs.map((m, i) => m.fallback ? <div key={i} className="glass p-3.5 text-sm"><p className="font-bold">Informasi belum tersedia di Knowledge Base</p><button className="btn sec mt-2" disabled={m.sent} onClick={() => forward(i)}>{m.sent ? "Sudah diteruskan" : "Teruskan ke Admin Humas"}</button></div>
        : <div key={i} className={"flex " + (m.me ? "justify-end" : "")}><p className={"text-sm px-3.5 py-2.5 rounded-2xl leading-relaxed " + (m.me ? "pri" : "bg-white")} style={{ maxWidth: "85%" }}>{m.text}</p></div>)}
      {typing && <p className="text-sm text-gray-500 animate-pulse">Asisten sedang mengetik…</p>}
      <div ref={end} />
    </div>
    <div className="flex gap-2 overflow-x-auto pb-1">{(ctx ? ["Berapa biaya?", "Sisa kuota?", "Jadwal dan lokasi?", "Dresscode?"] : ["Cara mendaftar?", "Cara bayar?", "Kapan tiket terbit?"]).map((q) => <button key={q} className="btn sec whitespace-nowrap text-xs" onClick={() => send(q)}>{q}</button>)}</div>
    <div className="flex gap-2"><input className="in" aria-label="Pertanyaan" placeholder="Tulis pertanyaan…" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(t)} /><button className="btn pri" aria-label="Kirim" onClick={() => send(t)}><Send size={16} /></button></div>
  </div>;
}

export default function App() {
  const [events, setEvents] = useState(EVENTS), [regs, setRegs] = useState(REGS), [faqs, setFaqs] = useState(FAQS);
  const [queue, setQueue] = useState([{ id: 1, q: "Apakah tersedia lahan parkir untuk peserta?", org: "HMTI" }]);
  const [accounts, setAccounts] = useState(AKUN), [students, setStudents] = useState([MHS]);
  const [user, setUser] = useState(null), [next, setNext] = useState(null), [page, setPage] = useState("landing"), [tab, setTab] = useState("dash");
  const [sel, setSel] = useState(1), [kode, setKode] = useState(null), [saved, setSaved] = useState([]);
  const [q, setQ] = useState(""), [kat, setKat] = useState("Semua"), [onlySaved, setOnlySaved] = useState(false), [loading, setLoading] = useState(true);
  const [msgs, setMsgs] = useState([{ text: "Halo! Tanyakan apa saja soal kegiatan Ormawa & UKM." }]);
  const [typing, setTyping] = useState(false), [ctx, setCtx] = useState(null), [float, setFloat] = useState(false), [toast, setToast] = useState("");
  const counter = useRef(843);
  const [orgs, setOrgs] = useState(ORGS);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 400); return () => clearTimeout(t); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 3000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { const f = (e) => e.key === "Escape" && setFloat(false); window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, []);
  const event = events.find((e) => e.id === sel);
  const ctxEvent = events.find((e) => e.id === ctx);
  const go = (p, u = user) => {
    const need = p === "admin" ? "admin" : ["tiket", "daftar", "bayar"].includes(p) ? "mhs" : null;
    const blocked = need && u?.role !== need;
    if (blocked) setNext(p); else if (p === "login") setNext(null);
    setPage(blocked ? (need === "admin" ? "portal" : "login") : p); setFloat(false); window.scrollTo(0, 0);
  };
  const login = (u) => { setUser(u); setTab("dash"); go(u.role === "admin" ? "admin" : next && next !== "admin" ? next : "home", u); setNext(null); setToast("Berhasil masuk sebagai " + u.nama); };
  const logout = () => { setUser(null); setNext(null); setKode(null); setCtx(null); setMsgs((m) => m.slice(0, 1)); go("landing", null); setToast("Kamu sudah keluar"); };
  const who = user && <div className="flex items-center gap-3"><span className="text-xs text-right leading-tight"><b className="block">{user.nama}</b><span className="mono text-gray-500">{user.super ? "Semua data" : user.role === "admin" ? user.org : user.nim}</span></span><button className="btn sec" onClick={logout}>Keluar</button></div>;
  const ask = (text) => {
    setMsgs((m) => [...m, { me: true, text }]); setTyping(true);
    setTimeout(() => { const a = answer(text, faqs, ctxEvent); setMsgs((m) => [...m, a ? { text: a } : { fallback: true, org: ctxEvent?.org || null, q: (ctxEvent ? `[${ctxEvent.judul}] ` : "") + text }]); setTyping(false); }, 600);
  };
  const forward = (i) => {
    setQueue((x) => [...x, { id: Date.now(), q: msgs[i].q, org: msgs[i].org }]);
    setMsgs((m) => m.map((v, j) => (j === i ? { ...v, sent: true } : v)));
    setToast("Pertanyaan diteruskan ke Admin Humas");
  };
  const chat = <Chat msgs={msgs} ask={ask} forward={forward} typing={typing} ctx={ctxEvent} clearCtx={() => setCtx(null)} />;

  const register = (data) => {
    if (sisa(event) <= 0) return "Kuota sudah habis.";
    if (regs.some((r) => r.eventId === event.id && r.nim === data.nim)) return "NIM ini sudah terdaftar di kegiatan ini. Cek halaman Tiket.";
    const k = "ORMAWA-2026-" + String(counter.current++).padStart(4, "0");
    setRegs((r) => [{ ...data, kode: k, eventId: event.id, mine: true, bukti: null, status: event.biaya ? "Menunggu pembayaran" : "Terverifikasi" }, ...r]);
    setEvents((es) => es.map((e) => (e.id === event.id ? { ...e, terisi: e.terisi + 1 } : e)));
    setKode(k); go(event.biaya ? "bayar" : "tiket");
    setToast(event.biaya ? "Data tersimpan, lanjutkan pembayaran" : "E-Ticket terbit");
  };

  const list = events.filter((e) => (kat === "Semua" || e.kat === kat || e.org === kat) && (!onlySaved || saved.includes(e.id)) && (e.judul + e.org).toLowerCase().includes(q.toLowerCase()));
  const nav = [["home", "Beranda", Home], ["tiket", "Tiket", Ticket], ["chat", "Chatbot", MessageCircle]];

  return <div className="app"><style>{CSS}</style>
    {page === "admin" && user?.role === "admin" ? <Admin {...{ events, setEvents, regs, setRegs, faqs, setFaqs, queue, setQueue, tab, setTab, setToast, who, orgs, setOrgs, accounts, setAccounts, students }} sup={!!user.super} start={user.org} exit={() => go("home")} /> : <>
      <header className="sticky top-0 z-20 px-4 pt-4 pb-2"><nav className="glass max-w-6xl mx-auto px-3 py-2 flex flex-wrap items-center justify-end gap-2">
        <button className="btn ghost mr-auto font-extrabold tracking-tight" onClick={() => go("landing")}>Portal <span className="hidden md:inline text-blue-400">Ormawa & UKM</span></button>
        {nav.map(([id, label, I]) => <button key={id} className={"btn " + (page === id ? "pri" : "ghost")} aria-current={page === id ? "page" : undefined} onClick={() => go(id)}><I size={16} /><span className="hidden sm:inline">{label}</span></button>)}
        {user?.role === "admin" && <button className="btn sec" onClick={() => go("admin")}><Shield size={16} />Dashboard</button>}{who || <button className="btn sec" onClick={() => go("login")}>Masuk Akun</button>}
      </nav></header>
      <main className="max-w-6xl mx-auto px-4 pb-28">
        {page === "landing" && <Landing events={events} go={go} open={(id) => { setSel(id); go("detail"); }} />}
        {page === "login" && <Login login={login} students={students} setStudents={setStudents} />}
        {page === "portal" && <Portal login={login} accounts={accounts} setAccounts={setAccounts} orgs={orgs} />}
        {page === "home" && <>
          <section className="py-6 grid md:grid-cols-2 gap-4 items-end">
            <div><h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Temukan kegiatan kampus berikutnya</h1><p className="mt-2 text-gray-600"><b className="mono text-white">{events.filter((e) => sisa(e) > 0).length}</b> acara aktif, <b className="mono text-white">{events.reduce((n, e) => n + Math.max(0, sisa(e)), 0)}</b> kursi tersedia</p></div>
            <label className="glass flex items-center gap-2 px-4"><Search size={18} className="text-gray-500" /><input className="w-full bg-transparent py-3 outline-none" aria-label="Cari kegiatan" placeholder="Cari judul atau penyelenggara…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          </section>
          <div className="flex gap-2 overflow-x-auto pb-4">{["Semua", H, B, S, R, ...(events.some((e) => e.kat === "UKM Lainnya") ? ["UKM Lainnya"] : []), ...orgs.slice(ORGS.length).map((o) => o.nama)].map((k) => <button key={k} aria-pressed={kat === k} className={"btn whitespace-nowrap " + (kat === k ? "pri" : "sec")} onClick={() => setKat(k)}>{k}</button>)}<button aria-pressed={onlySaved} className={"btn whitespace-nowrap " + (onlySaved ? "pri" : "sec")} onClick={() => setOnlySaved(!onlySaved)}><Bookmark size={16} />Disimpan</button></div>
          {loading ? <div className="grid md:grid-cols-2 gap-4">{[1, 2, 3, 4].map((i) => <div key={i} className="glass h-48 animate-pulse" />)}</div>
            : !list.length ? <Empty title="Belum ada kegiatan yang cocok" text="Coba kata kunci lain atau hapus filter." label="Hapus filter" onClick={() => { setQ(""); setKat("Semua"); setOnlySaved(false); }} />
              : <div className="grid md:grid-cols-2 gap-4">{list.map((e, i) => <article key={e.id} className={"glass p-5 flex flex-col gap-3 " + (i === 0 ? "md:col-span-2" : "")}>
                <div className="flex justify-between items-center gap-2"><div className="flex gap-2 flex-wrap"><Badge c="#1856FF">{e.org}</Badge><Badge c={statusKuota(e)[1]}>{statusKuota(e)[0]}</Badge></div>
                  <button className="btn sec" aria-label="Simpan acara" aria-pressed={saved.includes(e.id)} onClick={() => setSaved((s) => (s.includes(e.id) ? s.filter((x) => x !== e.id) : [...s, e.id]))}><Bookmark size={16} fill={saved.includes(e.id) ? "#8FB0FF" : "none"} /></button></div>
                <h2 className="text-xl font-bold">{e.judul}</h2><p className="text-sm mono text-gray-600">{tg(e.tgl)} • {e.lokasi}</p><Bar e={e} />
                <div className="flex justify-between items-center mt-auto pt-2"><b className="mono text-lg">{rp(e.biaya)}</b><button className="btn sec" onClick={() => { setSel(e.id); go("detail"); }}>Lihat Detail</button></div>
              </article>)}</div>}
        </>}
        {page === "detail" && <div className="grid lg:grid-cols-3 gap-4 mt-4">
          <article className="glass p-6 lg:col-span-2 space-y-4"><button className="btn sec" onClick={() => go("home")}>← Kembali</button><h1 className="text-3xl font-extrabold tracking-tight">{event.judul}</h1><p className="text-gray-500 leading-relaxed">{event.desk}</p>
            <h2 className="font-bold pt-2">Rundown</h2><ul className="mono text-sm space-y-1.5">{event.rundown.map((r) => <li key={r}>• {r}</li>)}</ul>
            <dl className="grid sm:grid-cols-2 gap-3 text-sm pt-2">{[["Penyelenggara", event.org], ["Jadwal", tg(event.tgl)], ["Lokasi", event.lokasi], ["Syarat peserta", event.syarat], ["Dresscode", event.dress], ["Benefit", event.skp + " poin SKP dan e-sertifikat"]].map(([a, b]) => <div key={a} className="p-3 rounded-xl bg-white"><dt className="text-gray-500 text-xs">{a}</dt><dd className="font-bold mt-0.5">{b}</dd></div>)}</dl></article>
          <aside className="glass p-5 space-y-4 self-start lg:sticky top-24"><b className="mono text-2xl block">{rp(event.biaya)}</b><Bar e={event} /><button className="btn pri w-full" disabled={sisa(event) <= 0} onClick={() => go("daftar")}>{sisa(event) <= 0 ? "Pendaftaran ditutup" : "Daftar Sekarang"}</button><button className="btn sec w-full" onClick={() => { setCtx(event.id); go("chat"); }}>Tanya AI Seputar Acara Ini</button></aside>
        </div>}
        {page === "daftar" && <Register user={user} e={event} submit={register} back={() => go("detail")} />}
        {page === "bayar" && <Pay r={regs.find((r) => r.kode === kode)} e={events.find((e) => e.id === regs.find((r) => r.kode === kode).eventId)} setToast={setToast} done={(bukti) => { setRegs((x) => x.map((r) => (r.kode === kode ? { ...r, bukti, status: "Menunggu verifikasi" } : r))); go("tiket"); setToast("Bukti terkirim, menunggu verifikasi"); }} />}
        {page === "tiket" && user && <div className="space-y-4 max-w-3xl mx-auto mt-4"><h1 className="text-2xl font-extrabold">Tiket Saya</h1>
          {!regs.some((r) => r.nim === user?.nim) && <Empty title="Belum ada tiket" text="Tiket muncul setelah kamu mendaftar." label="Lihat kegiatan" onClick={() => go("home")} />}
          {regs.filter((r) => r.nim === user?.nim).map((r) => { const e = events.find((x) => x.id === r.eventId), ok = r.status === "Terverifikasi"; return <article key={r.kode} className="glass shine">
            <div className="p-5"><Badge c={ok ? "#07CA6B" : "#E89558"}>{r.status}</Badge><h2 className="text-xl font-bold mt-2">{e.judul}</h2><p className="text-sm">{r.nama} ({r.nim})</p><p className="text-sm mono text-gray-500">{tg(e.tgl)} • {e.lokasi}</p></div>
            <div className="border-t border-dashed border-gray-500 p-5 flex flex-wrap gap-4 items-center justify-between">{ok ? <QR code={r.kode} /> : <p className="text-sm">QR aktif setelah terverifikasi.</p>}<b className="mono">{r.kode}</b>
              {r.status === "Menunggu pembayaran" ? <button className="btn pri" onClick={() => { setKode(r.kode); go("bayar"); }}>Unggah bukti bayar</button> : <button className="btn sec" disabled={!ok} onClick={() => { save(r.kode + ".txt", `E-TICKET ${r.kode}\n${e.judul}\n${r.nama} (${r.nim})\n${tg(e.tgl)}, ${e.lokasi}`, "text/plain"); setToast("E-Ticket " + r.kode + " diunduh"); }}><Download size={16} />Unduh E-Ticket</button>}</div>
          </article>; })}</div>}
        {page === "chat" && <div className="glass p-4 max-w-3xl mx-auto mt-4" style={{ height: "72vh" }}>{chat}</div>}
      </main>
      <footer className="text-center text-xs text-gray-500 pb-24">Portal Kegiatan Ormawa & UKM Terpadu<br /><button className="underline py-3" onClick={() => go("portal")}>Portal Panitia (/admin)</button></footer>
      {page !== "chat" && <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
        {float && <div className="glass p-3" style={{ width: "min(360px,calc(100vw - 32px))", height: "min(480px,70vh)", background: "rgba(12,18,40,.92)" }}>{chat}</div>}
        <button className="btn pri shadow-lg" aria-expanded={float} onClick={() => setFloat(!float)}>{float ? <X size={18} /> : <MessageCircle size={18} />}{float ? "Tutup" : "Tanya AI"}</button></div>}
    </>}
    {toast && <div role="status" className="fixed top-20 left-4 right-4 sm:left-auto z-50 dark rounded-xl px-4 py-3 text-sm flex items-center gap-2 border border-white/15"><Check size={16} />{toast}</div>}
  </div>;
}

function Register({ e, submit, back, user }) {
  const F = [["nama", "Nama lengkap *"], ["nim", "NIM *"], ["prodi", "Program studi *"], ["angkatan", "Angkatan *"], ["email", "Email *"], ["wa", "Nomor WhatsApp *"]];
  const [d, setD] = useState({ nama: user.nama.startsWith("Mahasiswa ") ? "" : user.nama, nim: user.nim, prodi: "", angkatan: "", email: "", wa: "" }), [seen, setSeen] = useState({}), [step, setStep] = useState(0), [err, setErr] = useState("");
  const bad = (k) => { const v = d[k].trim(); if (!v) return "Wajib diisi"; if (k === "email" && !/^\S+@\S+\.\S+$/.test(v)) return "Format email belum benar"; if (k === "wa" && !/^(\+62|62|0)8\d{7,12}$/.test(v)) return "Contoh: 081234567890"; if (k === "angkatan" && !/^20\d{2}$/.test(v)) return "Isi 4 digit tahun"; return ""; };
  const part = step ? F.slice(4) : F.slice(0, 4);
  const next = () => {
    setSeen((s) => ({ ...s, ...Object.fromEntries(part.map(([k]) => [k, true])) }));
    if (part.some(([k]) => bad(k))) return;
    if (!step) return setStep(1);
    setErr(submit(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.trim()]))) || "");
  };
  return <div className="grid lg:grid-cols-3 gap-4 mt-4">
    <div className="glass p-6 lg:col-span-2 space-y-4"><h1 className="text-2xl font-extrabold">{step ? "Kontak" : "Data mahasiswa"}</h1><p className="text-sm text-gray-600">Langkah <span className="mono">{step + 1}/2</span></p>
      {part.map(([k, l]) => <Field key={k} label={l} value={d[k]} readOnly={k === "nim"} error={seen[k] && bad(k)} onChange={(x) => setD({ ...d, [k]: x.target.value })} onBlur={() => setSeen((s) => ({ ...s, [k]: true }))} />)}
      {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
      <div className="flex gap-2 pt-2"><button className="btn sec" onClick={() => (step ? setStep(0) : back())}>Kembali</button><button className="btn pri" onClick={next}>{step ? (e.biaya ? "Lanjut ke pembayaran" : "Terbitkan E-Ticket") : "Lanjut"}</button></div></div>
    <aside className="glass p-5 self-start"><p className="text-sm text-gray-500">Nama di sertifikat</p><p className="text-2xl font-extrabold break-words mt-1">{d.nama || "Nama kamu"}</p><p className="mt-4 text-sm font-bold">{e.judul}</p><p className="mono text-blue-400 mt-1">{rp(e.biaya)}</p></aside>
  </div>;
}

function Pay({ e, r, done, setToast }) {
  const [file, setFile] = useState(null), [err, setErr] = useState("");
  const pick = (f) => { if (!f) return; if (!/^(image\/|application\/pdf)/.test(f.type) || f.size > 5e6) { setFile(null); return setErr("Gunakan gambar atau PDF maksimal 5 MB, lalu pilih ulang."); } setErr(""); setFile(f); };
  const rek = "1234567890";
  return <div className="glass p-6 max-w-xl mx-auto mt-4 space-y-4"><h1 className="text-2xl font-extrabold">Pembayaran</h1><p>{e.judul}<br /><b className="mono text-2xl">{rp(e.biaya)}</b></p>
    <div className="flex flex-wrap gap-4 items-center"><QR code={"QRIS" + r.kode} /><div className="space-y-1"><p className="text-sm text-gray-500">Bank contoh, a.n. Bendahara {e.org}</p><b className="mono text-lg block">{rek}</b><button className="btn sec" onClick={() => navigator.clipboard.writeText(rek).then(() => setToast("Nomor rekening disalin"), () => setToast("Gagal menyalin, salin manual"))}><Copy size={16} />Salin</button></div></div>
    <label className="block border-2 border-dashed border-gray-500 rounded-2xl p-6 text-center cursor-pointer hover:border-blue-400 transition-colors" onDragOver={(x) => x.preventDefault()} onDrop={(x) => { x.preventDefault(); pick(x.dataTransfer.files[0]); }}><Upload className="mx-auto mb-2" />Seret bukti bayar ke sini atau pilih berkas<input type="file" accept="image/*,application/pdf" className="block mx-auto mt-3 text-sm" onChange={(x) => pick(x.target.files[0])} /></label>
    {file && <p className="mono text-sm break-all">{file.name} ({Math.ceil(file.size / 1024)} KB)</p>}{err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
    <button className="btn pri w-full" disabled={!file} onClick={() => done({ name: file.name, size: file.size, url: URL.createObjectURL(file), type: file.type })}>Kirim bukti bayar</button></div>;
}

function Admin({ events, setEvents, regs, setRegs, faqs, setFaqs, queue, setQueue, tab, setTab, setToast, exit, who, start, orgs, setOrgs, accounts, setAccounts, students, sup }) {
  const blankF = { q: "", keys: "", a: "" }, blankE = { judul: "", org: start === "Semua" ? "HMTI" : start, tgl: "", lokasi: "", biaya: 0, kuota: 50, desk: "" };
  const [org, setOrg] = useState(start), [f, setF] = useState(blankF), [g, setG] = useState(blankE), [s, setS] = useState(""), [proof, setProof] = useState(null), [del, setDel] = useState(null), [err, setErr] = useState("");
  const evs = events.filter((e) => org === "Semua" || e.org === org);
  const rows = regs.filter((r) => evs.some((e) => e.id === r.eventId));
  const shown = rows.filter((r) => (r.nama + r.nim + r.kode).toLowerCase().includes(s.toLowerCase()));
  const total = evs.reduce((n, e) => n + e.terisi, 0), wait = rows.filter((r) => r.status.startsWith("Menunggu")).length;
  const title = (id) => events.find((e) => e.id === id).judul;
  const saveFaq = () => {
    if (!f.q.trim() || !f.a.trim()) return setErr("Pertanyaan dan jawaban wajib diisi.");
    setFaqs((x) => (f.id ? x.map((v) => (v.id === f.id ? f : v)) : [...x, { ...f, org: sup ? f.org || null : start, id: Date.now() }]));
    if (f.from) setQueue((x) => x.filter((v) => v.id !== f.from));
    setF(blankF); setErr(""); setToast("FAQ tersimpan, chatbot diperbarui");
  };
  const saveEvent = () => {
    const old = events.find((e) => e.id === g.id), min = old ? old.terisi : 1;
    if (!g.judul.trim() || !g.tgl || !g.lokasi.trim() || +g.kuota < min || +g.biaya < 0) return setErr(`Lengkapi judul, tanggal, lokasi. Kuota minimal ${min}, biaya tidak boleh negatif.`);
    const kat = cariOrg(orgs, g.org).kat;
    const data = { skp: 1, dress: "Bebas sopan", syarat: "Mahasiswa aktif", rundown: ["Jadwal menyusul"], terisi: 0, ...g, kat, biaya: +g.biaya, kuota: +g.kuota };
    setEvents((x) => (g.id ? x.map((v) => (v.id === g.id ? data : v)) : [...x, { ...data, id: Date.now() }]));
    setG(blankE); setErr(""); setToast("Kegiatan tersimpan");
  };
  const csv = () => {
    const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const data = [["Kode", "Nama", "NIM", "Prodi", "Angkatan", "Email", "WhatsApp", "Kegiatan", "Status"], ...shown.map((r) => [r.kode, r.nama, r.nim, r.prodi, r.angkatan, r.email, r.wa, title(r.eventId), r.status])];
    save("rekap-pendaftar.csv", "\ufeff" + data.map((r) => r.map(cell).join(",")).join("\n"), "text/csv"); setToast("CSV diekspor");
  };
  return <div className="md:flex min-h-screen">
    <aside className="dark p-3 md:w-64 flex md:flex-col gap-2 overflow-x-auto border-b md:border-b-0 md:border-r border-white/10">
      <strong className="p-2 hidden md:block text-lg">Portal Panitia</strong>
      {[["dash", "Dashboard & FAQ", LayoutDashboard], ["daftar", "Pendaftar & Pembayaran", Users], ["acara", "Kegiatan", Calendar], ...(sup ? [["db", "Persetujuan & Database", Shield]] : [])].map(([id, l, I]) => <button key={id} className={"btn justify-start whitespace-nowrap " + (tab === id ? "pri" : "ghost")} onClick={() => { setTab(id); setErr(""); }}><I size={16} />{l}</button>)}
      <button className="btn sec md:mt-auto whitespace-nowrap" onClick={exit}>Lihat situs publik</button>
    </aside>
    <main className="flex-1 p-4 space-y-4 min-w-0">
      <div className="glass p-3 flex justify-between items-center gap-2"><b>{sup ? "Superadmin Kampus" : "Admin " + start}</b>{who}</div>
      {sup && <select className="in" style={{ maxWidth: 260 }} aria-label="Filter organisasi" value={org} onChange={(e) => setOrg(e.target.value)}>{["Semua", ...orgs.map((o) => o.nama)].map((o) => <option key={o} value={o}>{o === "Semua" ? "Semua Ormawa/UKM" : o}</option>)}</select>}
      <div className="glass grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">{[["Total pendaftar", total], ["Menunggu verifikasi", wait], ["Terverifikasi", total - wait], ["Sisa kuota", evs.reduce((n, e) => n + sisa(e), 0)]].map(([l, v]) => <div key={l} className="p-4"><p className="text-sm text-gray-600">{l}</p><b className="mono text-3xl mt-1 block">{v}</b></div>)}</div>
      {tab === "dash" && <div className="grid lg:grid-cols-3 gap-4">
        <section className="glass p-5 lg:col-span-2 space-y-3"><h2 className="font-bold text-lg">FAQ Knowledge Base</h2>
          <Field label="Pertanyaan" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /><Field label="Kata kunci" value={f.keys} onChange={(e) => setF({ ...f, keys: e.target.value })} /><Field label="Jawaban" value={f.a} onChange={(e) => setF({ ...f, a: e.target.value })} />
          {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}<button className="btn pri" onClick={saveFaq}>{f.id ? "Simpan perubahan" : "Tambah FAQ"}</button>{(f.id || f.from) && <button className="btn sec ml-2" onClick={() => setF(blankF)}>Batal</button>}
          <div className="overflow-x-auto pt-2"><table className="w-full text-sm"><tbody>{faqs.filter((x) => sup || x.org === start).map((x) => <tr key={x.id} className="border-t border-white/10"><td className="py-3 pr-2"><b>{x.q}</b><br /><span className="text-gray-500">{x.a}</span></td><td className="whitespace-nowrap text-right"><button className="btn ghost" aria-label="Ubah FAQ" onClick={() => setF(x)}><Pencil size={16} /></button><button className="btn ghost" aria-label="Hapus FAQ" onClick={() => (del === x.id ? setFaqs((v) => v.filter((y) => y.id !== x.id)) : setDel(x.id))}>{del === x.id ? "Yakin?" : <Trash2 size={16} />}</button></td></tr>)}</tbody></table></div>
          {!faqs.some((x) => sup || x.org === start) && <p className="text-sm text-gray-500">Belum ada FAQ. Isi formulir di atas untuk menambahkan.</p>}</section>
        <div className="space-y-4"><section className="glass p-5 space-y-3"><h2 className="font-bold text-lg">Belum Terjawab</h2>{!queue.some((x) => sup || x.org === start) && <p className="text-sm text-gray-500">Semua pertanyaan sudah ditindaklanjuti.</p>}{queue.filter((x) => sup || x.org === start).map((x) => <div key={x.id} className="text-sm border-t border-white/10 pt-3"><p>{x.q}</p><button className="btn sec mt-2" onClick={() => setF({ q: x.q, keys: "", a: "", from: x.id, org: x.org })}>Tindak lanjut</button></div>)}</section>
          <section className="glass p-5 space-y-3"><h2 className="font-bold text-lg">Kuota Kegiatan</h2>{evs.map((e) => <div key={e.id}><p className="text-sm mb-1">{e.judul}</p><Bar e={e} /></div>)}</section></div>
      </div>}
      {tab === "daftar" && <section className="glass p-5 space-y-3">
        <div className="flex flex-wrap gap-2"><input className="in flex-1" aria-label="Cari pendaftar" placeholder="Cari nama, NIM, atau kode" value={s} onChange={(e) => setS(e.target.value)} /><button className="btn sec" disabled={!shown.length} onClick={csv}>Ekspor CSV</button></div>
        {!shown.length ? <Empty title="Tidak ada pendaftar" text="Ubah pencarian atau filter organisasi." label="Reset" onClick={() => { setS(""); setOrg("Semua"); }} /> : <div className="overflow-x-auto"><table className="w-full text-sm whitespace-nowrap"><thead><tr className="text-left text-gray-500">{["Peserta", "Kegiatan", "Status", "Aksi"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{shown.map((r) => <tr key={r.kode} className="border-t border-white/10"><td className="p-2"><b>{r.nama}</b><br /><span className="mono text-xs text-gray-500">{r.nim} / {r.kode}</span></td><td className="p-2">{title(r.eventId)}</td><td className="p-2">{r.status}</td><td className="p-2">{r.bukti && <button className="btn sec mr-2" onClick={() => setProof(r)}>Lihat bukti</button>}{!sup && r.status === "Menunggu verifikasi" && <button className="btn pri" onClick={() => { setRegs((x) => x.map((v) => (v.kode === r.kode ? { ...v, status: "Terverifikasi" } : v))); setToast("Terverifikasi, E-Ticket aktif"); }}>Verifikasi</button>}</td></tr>)}</tbody></table></div>}
        {proof && <div className="border-t border-white/10 pt-3 space-y-2"><p className="mono text-sm break-all">{proof.nama}: {proof.bukti.name} ({Math.ceil(proof.bukti.size / 1024)} KB)</p>{!proof.bukti.url ? <p className="text-sm text-gray-500">Data contoh, tidak ada berkas asli.</p> : proof.bukti.type === "application/pdf" ? <a className="underline" href={proof.bukti.url} target="_blank" rel="noreferrer">Buka PDF</a> : <img src={proof.bukti.url} alt="Bukti bayar" className="max-h-80 rounded-xl" />}<button className="btn sec" onClick={() => setProof(null)}>Tutup</button></div>}
      </section>}
      {sup && tab === "db" && <section className="glass p-5 space-y-3"><h2 className="font-bold text-lg">Pengajuan Ormawa/UKM</h2>
        {!accounts.some((a) => a.status === "Menunggu") && <p className="text-sm text-gray-500">Tidak ada pengajuan yang menunggu.</p>}
        {accounts.filter((a) => a.status === "Menunggu").map((a) => <div key={a.org} className="flex flex-wrap justify-between items-center gap-2 text-sm p-3 rounded-xl bg-white"><span><b>{a.org}</b><br />{a.email}</span><span className="flex gap-2"><button className="btn pri" onClick={() => { setAccounts((x) => x.map((v) => (v.org === a.org ? { ...v, status: "Disetujui" } : v))); setOrgs((x) => [...x, { nama: a.org, kat: a.kat }]); setToast(a.org + " disetujui"); }}>Setujui</button><button className="btn sec" onClick={() => { setAccounts((x) => x.filter((v) => v.org !== a.org)); setToast("Pengajuan ditolak"); }}>Tolak</button></span></div>)}
        <h2 className="font-bold text-lg pt-2">Seluruh database</h2><p className="mono text-sm text-gray-500">Kegiatan: {events.length} | Pendaftaran: {regs.length} | FAQ: {faqs.length} | Akun mahasiswa: {students.length} | Akun panitia: {accounts.length}</p>
        <div className="overflow-x-auto"><table className="w-full text-sm whitespace-nowrap"><tbody>{accounts.map((a) => <tr key={a.org} className="border-t border-white/10"><td className="py-2.5 pr-3">{a.org}</td><td className="pr-3 text-gray-500">{a.email}</td><td>{a.status}</td></tr>)}</tbody></table></div></section>}
      {tab === "acara" && <div className="grid lg:grid-cols-2 gap-4">
        {!sup && <section className="glass p-5 space-y-3"><h2 className="font-bold text-lg">{g.id ? "Ubah kegiatan" : "Tambah kegiatan"}</h2>
          <p className="text-sm text-gray-500">Penyelenggara: <b className="text-white">{start}</b></p>
          {[["judul", "Judul"], ["tgl", "Tanggal", "date"], ["lokasi", "Lokasi"], ["biaya", "Biaya (Rp)", "number"], ["kuota", "Kuota", "number"], ["desk", "Deskripsi"]].map(([k, l, t]) => <Field key={k} label={l} type={t || "text"} value={g[k]} onChange={(e) => setG({ ...g, [k]: e.target.value })} />)}
          {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}<button className="btn pri" onClick={saveEvent}>Simpan kegiatan</button>{g.id && <button className="btn sec ml-2" onClick={() => setG(blankE)}>Batal</button>}</section>}
        <section className="glass p-5 self-start space-y-2">{!evs.length && <p className="text-sm text-gray-500">Belum ada kegiatan. Tambahkan lewat formulir Tambah kegiatan.</p>}{evs.map((e) => <div key={e.id} className="flex justify-between items-center gap-2 border-b border-white/10 py-2.5 text-sm"><span>{e.judul}</span>{sup ? <span className="text-gray-500">{e.org}</span> : <button className="btn sec" onClick={() => setG(e)}>Ubah</button>}</div>)}</section>
      </div>}
    </main>
  </div>;
}

function Landing({ events, go, open }) {
  const near = [...events].sort((a, b) => a.tgl.localeCompare(b.tgl)).slice(0, 3);
  return <div className="space-y-12 py-8">
    <section className="max-w-3xl py-6"><h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">Portal Kegiatan Ormawa & UKM Terpadu</h1>
      <p className="mt-4 text-lg text-gray-600 leading-relaxed">Daftar seminar dan lomba kampus di satu tempat, dengan asisten AI yang siap menjawab 24/7.</p>
      <div className="flex flex-wrap gap-3 mt-7"><button className="btn pri" onClick={() => go("home")}>Jelajahi Kegiatan</button><button className="btn sec" onClick={() => go("login")}>Masuk Akun</button></div></section>
    <section className="grid md:grid-cols-3 gap-4">{[[Users, "Satu Pintu Semua Ormawa & UKM", "Himpunan, BEM, dan UKM dalam satu katalog."], [MessageCircle, "AI Chatbot FAQ 24/7", "Tanya biaya, jadwal, dan syarat kapan saja."], [Ticket, "E-Ticket Digital Instan", "Acara gratis langsung terbit, berbayar setelah verifikasi."]].map(([I, t, d]) => <div key={t} className="glass p-6"><I size={24} className="text-blue-400" /><h2 className="font-bold text-lg mt-4">{t}</h2><p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{d}</p></div>)}</section>
    <section className="glass p-6"><h2 className="text-xl font-bold mb-3">Acara terdekat</h2>{near.map((e) => <button key={e.id} className="w-full flex flex-wrap justify-between items-center gap-2 text-left py-3.5 px-2 rounded-xl hover:bg-white/5 transition-colors border-b border-white/10" onClick={() => open(e.id)}><span><b className="block text-base">{e.judul}</b><span className="text-sm text-gray-600">{e.org} • {e.lokasi}</span></span><span className="mono text-sm text-right"><span className="block">{tg(e.tgl)}</span><span className="text-blue-400 font-bold">{rp(e.biaya)}</span></span></button>)}<button className="btn sec mt-5" onClick={() => go("home")}>Lihat semua kegiatan</button></section>
  </div>;
}

function Login({ login, students, setStudents }) {
  const [baru, setBaru] = useState(false), [d, setD] = useState({ nama: "", nim: "", pw: "" }), [err, setErr] = useState("");
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value }), enter = (e) => e.key === "Enter" && submit();
  const masuk = (u) => login({ role: "mhs", nim: u.nim, nama: u.nama });
  const submit = () => {
    const nim = d.nim.trim().toUpperCase(), ada = students.find((x) => x.nim === nim);
    if (!nim || d.pw.length < 6 || (baru && !d.nama.trim())) return setErr("Lengkapi data. Kata sandi minimal 6 karakter.");
    if (!baru) return ada && ada.pw === d.pw ? masuk(ada) : setErr("NIM atau kata sandi salah.");
    if (ada) return setErr("NIM sudah terdaftar. Silakan masuk.");
    const u = { nim, nama: d.nama.trim(), pw: d.pw };
    setStudents((x) => [...x, u]); masuk(u);
  };
  return <div className="glass max-w-md mx-auto mt-8 p-6 space-y-4"><h1 className="text-2xl font-extrabold">Masuk Akun</h1>
    <div className="grid grid-cols-2 gap-2">{[[false, "Masuk"], [true, "Daftar"]].map(([v, l]) => <button key={l} aria-pressed={baru === v} className={"btn " + (baru === v ? "pri" : "sec")} onClick={() => { setBaru(v); setErr(""); }}>{l}</button>)}</div>
    {baru && <Field label="Nama lengkap" value={d.nama} onChange={set("nama")} onKeyDown={enter} />}
    <Field label="NIM" value={d.nim} onChange={set("nim")} onKeyDown={enter} /><Field label="Kata Sandi" type="password" value={d.pw} onChange={set("pw")} onKeyDown={enter} />
    {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
    <button className="btn pri w-full" onClick={submit}>{baru ? "Daftar & Masuk" : "Masuk"}</button>
    <button className="btn sec w-full" onClick={() => masuk(MHS)}>Masuk Demo Mahasiswa</button></div>;
}

function Portal({ login, accounts, setAccounts, orgs }) {
  const [mode, setMode] = useState("org"), [d, setD] = useState({ org: "", jenis: "Himpunan", email: "", pw: "" }), [msg, setMsg] = useState("");
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value }), enter = (e) => e.key === "Enter" && submit();
  const masuk = (a) => login({ role: "admin", org: a.org, email: a.email, nama: "Panitia " + a.org });
  const submit = () => {
    const email = d.email.trim().toLowerCase(), nama = rapi(d.org);
    if (!/^\S+@\S+\.\S+$/.test(email) || d.pw.length < 6) return setMsg("Isi email valid dan kata sandi minimal 6 karakter.");
    if (mode === "super") return email === SUPER.email && d.pw === "super123" ? login(SUPER) : setMsg("Email atau kata sandi salah.");
    const ada = accounts.find((a) => a.org.toLowerCase() === nama.toLowerCase());
    if (mode === "org") {
      if (!ada || ada.email !== email || ada.pw !== d.pw) return setMsg("Organisasi, email, atau kata sandi salah.");
      return ada.status === "Disetujui" ? masuk(ada) : setMsg("Pengajuan masih menunggu persetujuan Superadmin.");
    }
    if (nama.length < 3 || nama.toLowerCase() === "semua") return setMsg("Nama Ormawa/UKM minimal 3 karakter.");
    if (ada || cariOrg(orgs, nama)) return setMsg("Organisasi sudah terdaftar atau sedang diajukan.");
    setAccounts((x) => [...x, { org: nama, kat: { Himpunan: H, BEM: B, UKM: "UKM Lainnya" }[d.jenis], email, pw: d.pw, status: "Menunggu" }]);
    setMsg("Pengajuan terkirim. Tunggu persetujuan Superadmin.");
  };
  return <div className="glass max-w-md mx-auto mt-8 p-6 space-y-4"><h1 className="text-2xl font-extrabold">Portal Panitia & Pengelola Database</h1>
    <div className="flex flex-wrap gap-2">{[["org", "Admin Ormawa/UKM"], ["super", "Superadmin Kampus"], ["baru", "Ajukan Ormawa/UKM"]].map(([k, l]) => <button key={k} aria-pressed={mode === k} className={"btn " + (mode === k ? "pri" : "sec")} onClick={() => { setMode(k); setMsg(""); }}>{l}</button>)}</div>
    {mode !== "super" && <><Field label="Nama Ormawa/UKM" list={mode === "org" ? "daftar-org" : undefined} autoComplete="off" value={d.org} onChange={set("org")} onKeyDown={enter} /><datalist id="daftar-org">{orgs.map((o) => <option key={o.nama} value={o.nama} />)}</datalist></>}
    {mode === "baru" && <label className="block text-sm font-bold">Kategori Organisasi<select className="in mt-1.5" value={d.jenis} onChange={set("jenis")}>{["Himpunan", "BEM", "UKM"].map((o) => <option key={o}>{o}</option>)}</select></label>}
    <Field label="Email" type="email" value={d.email} onChange={set("email")} onKeyDown={enter} /><Field label="Kata Sandi" type="password" value={d.pw} onChange={set("pw")} onKeyDown={enter} />
    {msg && <p role="status" className="text-sm">{msg}</p>}
    <button className="btn pri w-full" onClick={submit}>{mode === "baru" ? "Kirim pengajuan" : "Masuk"}</button>
    {mode !== "baru" && <button className="btn sec w-full" onClick={() => (mode === "super" ? login(SUPER) : masuk(AKUN[0]))}>{mode === "super" ? "Demo Superadmin" : "Demo Admin HMTI"}</button>}</div>;
}
Cara Menerapkannya:
Buka frontend/src/PortalOrmawa.jsx di VS Code, hapus isinya (Ctrl + A), tempel kode di atas (Ctrl + V), lalu simpan (Ctrl + S).

Salin ke dalam container Docker lewat terminal VS Code:

PowerShell
docker cp ./frontend/src/PortalOrmawa.jsx ormawa_frontend:/app/src/PortalOrmawa.jsx
Segarkan browser di http://localhost:5173/ (Ctrl + Shift + R)—seluruh navbar, tombol kaca, dan kartu akan tampil bersih dan sejajar.


kenapa tampilannya nggak kaya yang di claudenya sih sumpah nggak rapi banget nggak suka 
Wajar banget kamu kesel ngeliat tampilannya kayak gitu—dari screenshot-mu kelihatan jelas 3 kartu fitur malah numpuk memanjang ke bawah, terus tombol daftar Acara terdekat sama Portal Panitia (/admin) berubah jadi kotak putih polos yang mepet-mepet!   
image.jpg

Penyebab utamanya cuma satu: Tailwind CSS di container Docker-mu belum jalan/termuat, jadi semua kelas layout seperti grid md:grid-cols-3, flex justify-between, p-6, dan space-y-12 nggak kebaca sama sekali. Akibatnya elemen HTML tampil mentahan dan tombol <button> balik ke warna putih bawaan browser.   
image.jpg

Cara benerinnya gampang banget, cukup pastikan index.css tersimpan dan ter-copy ke dalam container Docker:

Cek frontend/src/index.css di VS Code:
Pastikan isinya 3 baris ini lalu tekan Ctrl + S:

CSS
@tailwind base;
@tailwind components;
@tailwind utilities;
Pastikan frontend/src/main.jsx mengimpor ./index.css:
Buka frontend/src/main.jsx, pastikan di bagian atas ada baris import './index.css'; lalu simpan (Ctrl + S).

Salin semua file konfigurasi Tailwind & src ke dalam container Docker:
Jalankan perintah ini di terminal VS Code (C:\SISTEM INFORMASI):

PowerShell
docker cp ./frontend/tailwind.config.js ormawa_frontend:/app/tailwind.config.js
docker cp ./frontend/postcss.config.js ormawa_frontend:/app/postcss.config.js
docker cp ./frontend/src/. ormawa_frontend:/app/src/
docker restart ormawa_frontend
Refresh browser (Ctrl + Shift + R) di http://localhost:5173/:
Begitu Tailwind-nya aktif, 3 kartu fitur langsung jejer 3 kolom ke samping, jarak antar-teks lega, dan daftar Acara terdekat jadi transparan kaca rapi persis seperti di pratinjau Claude.

Coba jalanin 4 langkah itu dulu, terus kasih tau hasilnya ya!

masih sama aja 
Tampilan di layar masih menumpuk satu kolom karena Vite belum memproses file CSS Tailwind (atau jendela browser sedang terbuka dalam lebar sempit/mobile sehingga kelas responsif md:grid-cols-3 memang otomatis turun ke bawah). Namun, bagian Acara terdekat yang masih polos tanpa tata letak kolom membuktikan bahwa Tailwind CSS belum aktif di dalam proyek Vite (bisa karena postcss.config.js / tailwind.config.js memakai export default di lingkungan CommonJS atau belum terinstal di node_modules container).

Solusi paling cepat dan pasti berhasil adalah memuat Tailwind CSS langsung lewat CDN di frontend/index.html sehingga tampilan langsung rapi 100% seperti pratinjau Claude tanpa bergantung pada konfigurasi PostCSS di Docker:

Tambahkan Script Tailwind CDN di frontend/index.html:
Buka file frontend/index.html di VS Code, ganti seluruh isinya dengan kode berikut, lalu tekan Ctrl + S:

HTML
<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Portal Kegiatan Ormawa & UKM</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body class="bg-[#070B19] text-white antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
Verification: File frontend/index.html tersimpan tanpa tanda titik putih di tab editor VS Code.

Salin index.html ke Container Docker & Restart Vite:
Jalankan perintah berikut di terminal VS Code (C:\SISTEM INFORMASI):

PowerShell
docker cp ./frontend/index.html ormawa_frontend:/app/index.html
docker restart ormawa_frontend
Verification: Terminal menampilkan nama container ormawa_frontend tanpa pesan error.

Muat Ulang Halaman Browser & Perlebar Jendela:
Buka tab http://localhost:5173/, tekan Ctrl + Shift + R untuk memuat ulang halaman, dan pastikan jendela browser terbuka penuh (maximize).
Verification: Tiga kartu fitur (Satu Pintu Semua Ormawa & UKM, AI Chatbot FAQ 24/7, E-Ticket Digital Instan) berjajar 3 kolom ke samping dan daftar Acara terdekat tersusun rapi kiri-kanan persis seperti pratinjau di Claude.

AKHIRNYAA
Mantap! Akhirnya tampil rapi 100% persis seperti desain aslinya—navbar kaca transparan sejajar, tipografi tebal, latar gelap mesh elegan, 3 kartu fitur berjajar rapi, dan tombol Tanya AI melayang di pojok kanan bawah.

Sekarang semua fitur di Portal Kegiatan Ormawa & UKM Terpadu sudah siap dicoba langsung:

Alur Mahasiswa: Klik Jelajahi Kegiatan atau Masuk Akun (pakai tombol Masuk Demo Mahasiswa sebagai Lail) untuk mendaftar acara, mengunggah bukti bayar, dan mengunduh E-Ticket.

AI Chatbot 24/7: Klik Tanya AI atau buka halaman detail acara lalu pilih Tanya AI Seputar Acara Ini untuk menguji jawaban otomatis seputar biaya, kuota, dan jadwal.

Portal Panitia & Superadmin: Gulir ke bagian bawah lalu klik Portal Panitia (/admin) untuk mencoba fitur verifikasi bukti bayar, kelola FAQ chatbot, dan ekspor rekap CSV.

Kalau sudah puas mengeksplorasi tampilannya dan ingin menyambungkan frontend ini ke API backend & database PostgreSQL yang sudah berjalan di container ormawa_backend dan ormawa_db, beri tahu saja ya!

ini kalau mau  lihat databasenya gimana 
Ada dua cara untuk melihat database di proyekmu, tergantung apakah kamu mau melihat database simulasi bawaan tampilan web atau database PostgreSQL asli yang berjalan di Docker:

1. Melihat Database Simulasi di Tampilan Web (Superadmin)
Saat ini, data di PortalOrmawa.jsx masih disimpan di memori browser. Kamu bisa langsung melihat seluruh rekap datanya lewat akun Superadmin:

Di halaman http://localhost:5173/, gulir ke bagian paling bawah lalu klik Portal Panitia (/admin) (atau klik tombol Keluar dulu jika sedang masuk sebagai mahasiswa).

Pilih tab Superadmin Kampus, lalu klik tombol Demo Superadmin (atau isi email superadmin@example.ac.id dan sandi super123).

Di menu sebelah kiri, klik Persetujuan & Database—di sana tampil seluruh daftar akun panitia, pengajuan UKM baru, serta ringkasan jumlah kegiatan, pendaftaran, dan FAQ.

2. Melihat Database PostgreSQL Asli di Docker (Adminer)
Di docker-compose.yml milikmu sudah terpasang layanan Adminer (ormawa_db_admin) yang berjalan di port 8081 untuk mengelola database PostgreSQL (ormawa_db):

Buka tab baru di browser dan kunjungi http://localhost:8081.

Isi formulir login Adminer sesuai nilai yang ada di file .env proyekmu:

System: PostgreSQL

Server: db

Username: (isi sesuai DB_USER di file .env)

Password: (isi sesuai DB_PASSWORD di file .env)

Database: (isi sesuai DB_NAME di file .env)

Klik Login—kamu bisa langsung melihat seluruh tabel (User, Event, Registration, Faq, dll.) hasil migrasi Prisma dan seed.js.

(Catatan: Saat ini perubahan data yang kamu lakukan di web localhost:5173 belum otomatis masuk ke PostgreSQL localhost:8081 karena kode PortalOrmawa.jsx masih memakai data statis di browser dan belum dihubungkan dengan fetch/axios ke backend http://localhost:4000/api.)

ini hmti gimana email dan passwordnya 
Untuk masuk sebagai Admin HMTI di form tersebut, gunakan kredensial berikut (atau langsung klik tombol Demo Admin HMTI di bagian bawah form):

Nama Ormawa/UKM: HMTI

Email: panitia.hmti@example.ac.id

Kata Sandi: demo123

Sebagai referensi untuk akun demo lainnya jika dibutuhkan:

Superadmin Kampus: Email superadmin@example.ac.id | Sandi super123 (atau klik tombol Demo Superadmin di tab Superadmin Kampus)

Admin Ormawa/UKM lainnya: Format email panitia.<namaorgtanpaspasi>@example.ac.id (contoh: panitia.bemfakultas@example.ac.id, panitia.ukmmusik@example.ac.id, panitia.ukmmapala@example.ac.id, panitia.ukmriset@example.ac.id) dengan sandi demo123

kalau semisal kita tambahin animasi gimana ya jadinya lucu nggak sih hehe
Lucu dan hidup banget pastinya, asal animasinya pas dan nggak lebay biar tetap enak dilihat! Kebetulan desain kita sekarang udah pakai gaya dark glassmorphism, jadi kalau ditambah animasi halus bakal berasa kayak web aplikasi kampus kekinian yang niat banget.

Beberapa ide animasi ringan yang bisa langsung bikin tampilannya makin gemes:

Latar Belakang Mesh Bernapas: Cahaya gradasi biru dan ungu di belakang bisa pelan-pelan gerak mengambang pelan, jadi nggak kaku.

Kartu Hover Mengangkat & Bercahaya: Pas kursor diarahkan ke kartu kegiatan atau 3 kartu fitur utama, kartunya sedikit naik ke atas dengan garis pinggir (border) yang menyala tipis.

Animasi Masuk Bertahap (Stagger): Pas halaman baru dibuka atau pindah tab (Beranda, Tiket, Chatbot), elemen-elemennya muncul pelan dari bawah ke atas secara bergantian.

Tombol Tanya AI Berdenyut Halus: Tombol melayang di pojok kanan bawah bisa dikasih efek pulse lembut atau ikonnya goyang dikit biar menarik perhatian mahasiswa yang bingung.

Kilau E-Ticket Interaktif: Efek kilau cahaya (shine) yang tadi udah ada di tiket bisa dibuat ikut gerak pelan pas kursor digeser di atas tiketnya.

Mau aku langsung bikinin update kode PortalOrmawa.jsx-nya dengan animasi-animasi halus di atas biar kamu bisa langsung lihat hasilnya di browser?

boleh deh biar nggak flat sama beberapa bagian tolong di sesuikan biar nggak kelihatan kosong banget sih
Siap! Biar nggak berasa flat dan nggak terlalu kosong terutama di halaman utama (Landing), aku tambahkan beberapa elemen visual, kartu statistik langsung di hero, dan animasi halus di seluruh antarmuka:

Hero Section 2 Kolom + Kartu Pratinjau Acara Unggulan: Sisi kanan halaman utama yang tadinya kosong sekarang diisi kartu interaktif Acara Unggulan Minggu Ini dengan efek glow dan kilau cahaya otomatis, lengkap dengan bar kuota langsung.

Latar Belakang Aurora Mesh Bergerak & Grid Halus: Cahaya gradasi di latar belakang berdenyut pelan (@keyframes aurora) ditambah pola titik/grid samar supaya layar gelapnya punya kedalaman dimensi.

Efek Hover Kartu & Animasi Masuk Bertahap (Stagger): Kartu fitur, kartu acara, dan E-Ticket naik sedikit dengan pendar biru saat disentuh kursor, serta muncul mulus secara bergantian tiap pindah halaman.

Tombol Tanya AI Berdenyut Halus: Tombol melayang di pojok kanan bawah punya efek cincin denyut (pulse ring) lembut.

Berikut kode lengkap PortalOrmawa.jsx yang sudah diperbarui:

JavaScript
import React, { useState, useEffect, useRef } from "react";
import { Home, Ticket, MessageCircle, Bookmark, Shield, Search, X, Upload, Copy, Check, LayoutDashboard, Users, Calendar, Send, Trash2, Pencil, Download, Sparkles, ArrowRight, Award, MapPin } from "lucide-react";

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
.shine{position:relative;overflow:hidden}.shine:after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.18) 50%,transparent 65%);animation:shimmer 5s infinite;pointer-events:none}
.app .text-gray-500,.app .text-gray-600{color:#A9B4CE}
.app .bg-white:not(svg){background:rgba(255,255,255,.12)}
.app .bg-blue-50{background:rgba(24,86,255,.28)}
.app .bg-gray-200{background:rgba(255,255,255,.14)}
@media(prefers-reduced-motion:reduce){.app *{animation:none!important;transition:none!important}}`;

const ev = (id, judul, org, kat, tgl, lokasi, biaya, kuota, terisi, skp, dress, syarat, desk, rundown) =>
  ({ id, judul, org, kat, tgl, lokasi, biaya, kuota, terisi, skp, dress, syarat, desk, rundown });
const H = "Himpunan", B = "BEM Fakultas", S = "UKM Seni & Olahraga", R = "UKM Penalaran & Riset";
const EVENTS = [
  ev(1, "Workshop UI/UX: dari Riset ke Prototipe", "HMTI", H, "2027-01-16", "Lab Komputer D.2", 35000, 60, 52, 2, "Kemeja bebas rapi", "Mahasiswa aktif, membawa laptop", "Latihan merancang aplikasi kampus, dari wawancara pengguna sampai prototipe.", ["08.30 Registrasi", "09.00 Riset pengguna", "13.00 Prototipe & kritik desain"]),
  ev(2, "Seminar Kepemimpinan Mahasiswa", "BEM Fakultas", B, "2027-01-23", "Aula Gedung H Lt. 7", 0, 200, 126, 2, "Almamater", "Mahasiswa aktif semua prodi", "Diskusi mengelola organisasi dan konflik tim bersama alumni.", ["08.00 Registrasi", "09.00 Seminar", "11.00 Tanya jawab"]),
  ev(3, "Klinik Aransemen & Panggung Akustik", "UKM Musik", S, "2027-02-06", "Studio UKM", 20000, 40, 40, 1, "Bebas sopan", "Bisa memainkan alat musik atau bernyanyi", "Belajar aransemen lalu tampil di panggung kecil.", ["13.00 Klinik", "16.00 Panggung"]),
  ev(4, "Diklat Dasar Navigasi Darat", "UKM Mapala", S, "2027-02-13", "Basecamp Mapala", 75000, 30, 18, 3, "Pakaian lapangan, sepatu gunung", "Surat sehat", "Membaca peta, kompas, dan keselamatan lapangan.", ["06.00 Berangkat", "08.00 Materi", "13.00 Praktik"]),
  ev(5, "Kelas Penulisan Proposal PKM", "UKM Riset", R, "2027-01-30", "Ruang E.3.1", 0, 80, 71, 2, "Kemeja", "Membawa ide awal penelitian", "Menyusun latar belakang, metode, dan anggaran PKM.", ["09.00 Materi", "11.00 Bedah proposal"]),
];
const ORGS = [["HMTI", H], ["BEM Fakultas", B], ["UKM Musik", S], ["UKM Mapala", S], ["UKM Riset", R]].map(([nama, kat]) => ({ nama, kat }));
const rapi = (t) => t.trim().replace(/\s+/g, " ");
const cariOrg = (orgs, t) => orgs.find((o) => o.nama.toLowerCase() === rapi(t).toLowerCase());
const AKUN = ORGS.map((o) => ({ org: o.nama, kat: o.kat, email: `panitia.${o.nama.toLowerCase().replace(/\W/g, "")}@example.ac.id`, pw: "demo123", status: "Disetujui" })).concat({ org: "UKM Fotografi", kat: "UKM Lainnya", email: "panitia.foto@example.ac.id", pw: "demo123", status: "Menunggu" });
const SUPER = { role: "admin", super: true, org: "Semua", email: "superadmin@example.ac.id", nama: "Superadmin Kampus" };
const MHS = { nim: "A11.2024.15801", nama: "Lail", pw: "demo123" };
const FAQS = [
  { id: 1, q: "Bagaimana cara mendaftar kegiatan?", keys: "daftar pendaftaran registrasi", a: "Pilih kegiatan, tekan Daftar Sekarang, lalu isi data diri." },
  { id: 2, q: "Bagaimana cara bayar?", keys: "bayar pembayaran transfer qris rekening", a: "Transfer ke rekening bendahara atau QRIS, lalu unggah bukti bayar." },
  { id: 3, q: "Kapan e-ticket terbit?", keys: "tiket eticket terbit verifikasi", a: "Kegiatan gratis langsung terbit. Kegiatan berbayar aktif setelah panitia memverifikasi bukti bayar." },
  { id: 4, q: "Apakah ada sertifikat dan SKP?", keys: "sertifikat skp poin", a: "Ya. E-sertifikat dan poin SKP diberikan kepada peserta yang hadir." },
];
const reg = (kode, eventId, nama, nim, status, mine) => ({ kode, eventId, nama, nim, prodi: "Teknik Informatika", angkatan: "2024", email: nim.replace(/\./g, "") + "@mhs.example.ac.id", wa: "081200000000", status, mine, bukti: status === "Menunggu verifikasi" ? { name: "bukti-transfer.jpg", size: 184320 } : null });
const REGS = [
  reg("ORMAWA-2026-0842", 2, "Lail", "A11.2024.15801", "Terverifikasi", true),
  reg("ORMAWA-2026-0840", 1, "Nadia Rahmawati", "A11.2024.15644", "Menunggu verifikasi"),
  reg("ORMAWA-2026-0841", 4, "Bagas Prasetyo", "A11.2023.14992", "Menunggu verifikasi"),
];
const rp = (n) => (n ? "Rp" + n.toLocaleString("id-ID") : "Gratis");
const tg = (d) => new Date(d + "T00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
const sisa = (e) => e.kuota - e.terisi;
const statusKuota = (e) => (sisa(e) <= 0 ? ["Ditutup", "#EA2143"] : sisa(e) / e.kuota <= 0.15 ? ["Hampir penuh", "#E89558"] : ["Dibuka", "#07CA6B"]);
const STOP = "apa apakah bagaimana cara kapan yang di ke dan atau untuk saya kah ada bisa ini itu dengan dari".split(" ");
const words = (t) => t.toLowerCase().replace(/e-/g, "e").split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.includes(w));

function answer(text, faqs, e) {
  const w = words(text);
  const has = (...k) => k.some((x) => w.includes(x));
  if (e) {
    if (has("biaya", "harga", "htm")) return `Biaya ${e.judul}: ${rp(e.biaya)}.`;
    if (has("kuota", "sisa", "penuh")) return `Sisa kuota ${sisa(e)} dari ${e.kuota}.`;
    if (has("jadwal", "tanggal", "lokasi", "dimana", "tempat")) return `${tg(e.tgl)} di ${e.lokasi}.`;
    if (has("dresscode", "pakaian", "syarat")) return `Dresscode: ${e.dress}. Syarat: ${e.syarat}.`;
    if (has("skp", "sertifikat")) return `Peserta mendapat ${e.skp} poin SKP dan e-sertifikat.`;
  }
  const pool = faqs.filter((f) => !f.org || (e ? f.org === e.org : text.toLowerCase().includes(f.org.toLowerCase())));
  const best = pool.map((f) => [words(f.q + " " + f.keys).filter((k, i, a) => a.indexOf(k) === i && w.includes(k)).length, f]).sort((a, b) => b[0] - a[0])[0];
  return best && best[0] > 0 ? best[1].a : null;
}

const Badge = ({ c, children }) => <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: c + "22", border: `1px solid ${c}` }}><span className="w-2 h-2 rounded-full" style={{ background: c }} />{children}</span>;
const Bar = ({ e }) => <div><div className="flex justify-between text-xs mb-1.5"><span>Sisa kuota</span><span className="mono">{sisa(e)}/{e.kuota}</span></div><div className="h-2 rounded-full bg-gray-200 overflow-hidden"><div className="h-full rounded-full" style={{ width: (e.terisi / e.kuota) * 100 + "%", background: statusKuota(e)[1], transition: "width .6s cubic-bezier(.22,1,.36,1)" }} /></div></div>;
const Empty = ({ title, text, label, onClick }) => <div className="glass p-8 text-center anim-up"><p className="font-bold">{title}</p><p className="text-sm text-gray-600 mb-4">{text}</p>{label && <button className="btn pri" onClick={onClick}>{label}</button>}</div>;
const Field = ({ label, error, ...p }) => <label className="block text-sm font-bold">{label}<input className="in mt-1.5 font-normal" aria-invalid={!!error} {...p} />{error && <span className="text-xs font-normal block mt-1" style={{ color: "#FF8FA3" }}>{error}</span>}</label>;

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
      {msgs.map((m, i) => m.fallback ? <div key={i} className="glass p-3.5 text-sm anim-up"><p className="font-bold">Informasi belum tersedia di Knowledge Base</p><button className="btn sec mt-2" disabled={m.sent} onClick={() => forward(i)}>{m.sent ? "Sudah diteruskan" : "Teruskan ke Admin Humas"}</button></div>
        : <div key={i} className={"flex anim-up " + (m.me ? "justify-end" : "")}><p className={"text-sm px-3.5 py-2.5 rounded-2xl leading-relaxed " + (m.me ? "pri" : "bg-white")} style={{ maxWidth: "85%" }}>{m.text}</p></div>)}
      {typing && <p className="text-sm text-gray-500 animate-pulse">Asisten sedang mengetik…</p>}
      <div ref={end} />
    </div>
    <div className="flex gap-2 overflow-x-auto pb-1">{(ctx ? ["Berapa biaya?", "Sisa kuota?", "Jadwal dan lokasi?", "Dresscode?"] : ["Cara mendaftar?", "Cara bayar?", "Kapan tiket terbit?"]).map((q) => <button key={q} className="btn sec whitespace-nowrap text-xs" onClick={() => send(q)}>{q}</button>)}</div>
    <div className="flex gap-2"><input className="in" aria-label="Pertanyaan" placeholder="Tulis pertanyaan…" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(t)} /><button className="btn pri" aria-label="Kirim" onClick={() => send(t)}><Send size={16} /></button></div>
  </div>;
}

export default function App() {
  const [events, setEvents] = useState(EVENTS), [regs, setRegs] = useState(REGS), [faqs, setFaqs] = useState(FAQS);
  const [queue, setQueue] = useState([{ id: 1, q: "Apakah tersedia lahan parkir untuk peserta?", org: "HMTI" }]);
  const [accounts, setAccounts] = useState(AKUN), [students, setStudents] = useState([MHS]);
  const [user, setUser] = useState(null), [next, setNext] = useState(null), [page, setPage] = useState("landing"), [tab, setTab] = useState("dash");
  const [sel, setSel] = useState(1), [kode, setKode] = useState(null), [saved, setSaved] = useState([]);
  const [q, setQ] = useState(""), [kat, setKat] = useState("Semua"), [onlySaved, setOnlySaved] = useState(false), [loading, setLoading] = useState(true);
  const [msgs, setMsgs] = useState([{ text: "Halo! Tanyakan apa saja soal kegiatan Ormawa & UKM." }]);
  const [typing, setTyping] = useState(false), [ctx, setCtx] = useState(null), [float, setFloat] = useState(false), [toast, setToast] = useState("");
  const counter = useRef(843);
  const [orgs, setOrgs] = useState(ORGS);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 350); return () => clearTimeout(t); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 3000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { const f = (e) => e.key === "Escape" && setFloat(false); window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, []);
  const event = events.find((e) => e.id === sel);
  const ctxEvent = events.find((e) => e.id === ctx);
  const go = (p, u = user) => {
    const need = p === "admin" ? "admin" : ["tiket", "daftar", "bayar"].includes(p) ? "mhs" : null;
    const blocked = need && u?.role !== need;
    if (blocked) setNext(p); else if (p === "login") setNext(null);
    setPage(blocked ? (need === "admin" ? "portal" : "login") : p); setFloat(false); window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const login = (u) => { setUser(u); setTab("dash"); go(u.role === "admin" ? "admin" : next && next !== "admin" ? next : "home", u); setNext(null); setToast("Berhasil masuk sebagai " + u.nama); };
  const logout = () => { setUser(null); setNext(null); setKode(null); setCtx(null); setMsgs((m) => m.slice(0, 1)); go("landing", null); setToast("Kamu sudah keluar"); };
  const who = user && <div className="flex items-center gap-3"><span className="text-xs text-right leading-tight"><b className="block">{user.nama}</b><span className="mono text-gray-500">{user.super ? "Semua data" : user.role === "admin" ? user.org : user.nim}</span></span><button className="btn sec" onClick={logout}>Keluar</button></div>;
  const ask = (text) => {
    setMsgs((m) => [...m, { me: true, text }]); setTyping(true);
    setTimeout(() => { const a = answer(text, faqs, ctxEvent); setMsgs((m) => [...m, a ? { text: a } : { fallback: true, org: ctxEvent?.org || null, q: (ctxEvent ? `[${ctxEvent.judul}] ` : "") + text }]); setTyping(false); }, 600);
  };
  const forward = (i) => {
    setQueue((x) => [...x, { id: Date.now(), q: msgs[i].q, org: msgs[i].org }]);
    setMsgs((m) => m.map((v, j) => (j === i ? { ...v, sent: true } : v)));
    setToast("Pertanyaan diteruskan ke Admin Humas");
  };
  const chat = <Chat msgs={msgs} ask={ask} forward={forward} typing={typing} ctx={ctxEvent} clearCtx={() => setCtx(null)} />;

  const register = (data) => {
    if (sisa(event) <= 0) return "Kuota sudah habis.";
    if (regs.some((r) => r.eventId === event.id && r.nim === data.nim)) return "NIM ini sudah terdaftar di kegiatan ini. Cek halaman Tiket.";
    const k = "ORMAWA-2026-" + String(counter.current++).padStart(4, "0");
    setRegs((r) => [{ ...data, kode: k, eventId: event.id, mine: true, bukti: null, status: event.biaya ? "Menunggu pembayaran" : "Terverifikasi" }, ...r]);
    setEvents((es) => es.map((e) => (e.id === event.id ? { ...e, terisi: e.terisi + 1 } : e)));
    setKode(k); go(event.biaya ? "bayar" : "tiket");
    setToast(event.biaya ? "Data tersimpan, lanjutkan pembayaran" : "E-Ticket terbit");
  };

  const list = events.filter((e) => (kat === "Semua" || e.kat === kat || e.org === kat) && (!onlySaved || saved.includes(e.id)) && (e.judul + e.org).toLowerCase().includes(q.toLowerCase()));
  const nav = [["home", "Beranda", Home], ["tiket", "Tiket", Ticket], ["chat", "Chatbot", MessageCircle]];

  return <div className="app"><style>{CSS}</style>
    <div className="bg-mesh" /><div className="bg-grid" /><div className="orb orb-1" /><div className="orb orb-2" />
    <div className="content-layer">
      {page === "admin" && user?.role === "admin" ? <Admin {...{ events, setEvents, regs, setRegs, faqs, setFaqs, queue, setQueue, tab, setTab, setToast, who, orgs, setOrgs, accounts, setAccounts, students }} sup={!!user.super} start={user.org} exit={() => go("home")} /> : <>
        <header className="sticky top-0 z-20 px-4 pt-4 pb-2"><nav className="glass max-w-6xl mx-auto px-3 py-2 flex flex-wrap items-center justify-end gap-2">
          <button className="btn ghost mr-auto font-extrabold tracking-tight" onClick={() => go("landing")}>
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
            Portal <span className="hidden md:inline text-blue-400">Ormawa & UKM</span>
          </button>
          {nav.map(([id, label, I]) => <button key={id} className={"btn " + (page === id ? "pri" : "ghost")} aria-current={page === id ? "page" : undefined} onClick={() => go(id)}><I size={16} /><span className="hidden sm:inline">{label}</span></button>)}
          {user?.role === "admin" && <button className="btn sec" onClick={() => go("admin")}><Shield size={16} />Dashboard</button>}{who || <button className="btn sec" onClick={() => go("login")}>Masuk Akun</button>}
        </nav></header>
        <main className="max-w-6xl mx-auto px-4 pb-28">
          {page === "landing" && <Landing events={events} orgs={orgs} go={go} open={(id) => { setSel(id); go("detail"); }} />}
          {page === "login" && <Login login={login} students={students} setStudents={setStudents} />}
          {page === "portal" && <Portal login={login} accounts={accounts} setAccounts={setAccounts} orgs={orgs} />}
          {page === "home" && <>
            <section className="py-6 grid md:grid-cols-2 gap-4 items-end anim-up">
              <div><h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Temukan kegiatan kampus berikutnya</h1><p className="mt-2 text-gray-600"><b className="mono text-white">{events.filter((e) => sisa(e) > 0).length}</b> acara aktif, <b className="mono text-white">{events.reduce((n, e) => n + Math.max(0, sisa(e)), 0)}</b> kursi tersedia</p></div>
              <label className="glass flex items-center gap-2 px-4"><Search size={18} className="text-gray-500" /><input className="w-full bg-transparent py-3 outline-none" aria-label="Cari kegiatan" placeholder="Cari judul atau penyelenggara…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
            </section>
            <div className="flex gap-2 overflow-x-auto pb-4 anim-up d-1">{["Semua", H, B, S, R, ...(events.some((e) => e.kat === "UKM Lainnya") ? ["UKM Lainnya"] : []), ...orgs.slice(ORGS.length).map((o) => o.nama)].map((k) => <button key={k} aria-pressed={kat === k} className={"btn whitespace-nowrap " + (kat === k ? "pri" : "sec")} onClick={() => setKat(k)}>{k}</button>)}<button aria-pressed={onlySaved} className={"btn whitespace-nowrap " + (onlySaved ? "pri" : "sec")} onClick={() => setOnlySaved(!onlySaved)}><Bookmark size={16} />Disimpan</button></div>
            {loading ? <div className="grid md:grid-cols-2 gap-4">{[1, 2, 3, 4].map((i) => <div key={i} className="glass h-48 animate-pulse" />)}</div>
              : !list.length ? <Empty title="Belum ada kegiatan yang cocok" text="Coba kata kunci lain atau hapus filter." label="Hapus filter" onClick={() => { setQ(""); setKat("Semua"); setOnlySaved(false); }} />
                : <div className="grid md:grid-cols-2 gap-4">{list.map((e, i) => <article key={e.id} className={"glass card-hover p-5 flex flex-col gap-3 anim-up " + (i === 0 ? "md:col-span-2" : "")} style={{ animationDelay: `${i * 0.06}s` }}>
                  <div className="flex justify-between items-center gap-2"><div className="flex gap-2 flex-wrap"><Badge c="#1856FF">{e.org}</Badge><Badge c={statusKuota(e)[1]}>{statusKuota(e)[0]}</Badge><Badge c="#8B5CF6">{e.skp} SKP</Badge></div>
                    <button className="btn sec" aria-label="Simpan acara" aria-pressed={saved.includes(e.id)} onClick={() => setSaved((s) => (s.includes(e.id) ? s.filter((x) => x !== e.id) : [...s, e.id]))}><Bookmark size={16} fill={saved.includes(e.id) ? "#8FB0FF" : "none"} /></button></div>
                  <h2 className="text-xl font-bold">{e.judul}</h2><p className="text-sm mono text-gray-600">{tg(e.tgl)} • {e.lokasi}</p><Bar e={e} />
                  <div className="flex justify-between items-center mt-auto pt-2"><b className="mono text-lg text-blue-300">{rp(e.biaya)}</b><button className="btn sec" onClick={() => { setSel(e.id); go("detail"); }}>Lihat Detail <ArrowRight size={15} /></button></div>
                </article>)}</div>}
          </>}
          {page === "detail" && <div className="grid lg:grid-cols-3 gap-4 mt-4 anim-up">
            <article className="glass p-6 lg:col-span-2 space-y-4"><button className="btn sec" onClick={() => go("home")}>← Kembali</button><h1 className="text-3xl font-extrabold tracking-tight">{event.judul}</h1><p className="text-gray-500 leading-relaxed">{event.desk}</p>
              <h2 className="font-bold pt-2">Rundown</h2><ul className="mono text-sm space-y-1.5">{event.rundown.map((r) => <li key={r}>• {r}</li>)}</ul>
              <dl className="grid sm:grid-cols-2 gap-3 text-sm pt-2">{[["Penyelenggara", event.org], ["Jadwal", tg(event.tgl)], ["Lokasi", event.lokasi], ["Syarat peserta", event.syarat], ["Dresscode", event.dress], ["Benefit", event.skp + " poin SKP dan e-sertifikat"]].map(([a, b]) => <div key={a} className="p-3 rounded-xl bg-white"><dt className="text-gray-500 text-xs">{a}</dt><dd className="font-bold mt-0.5">{b}</dd></div>)}</dl></article>
            <aside className="glass p-5 space-y-4 self-start lg:sticky top-24"><b className="mono text-2xl block text-blue-300">{rp(event.biaya)}</b><Bar e={event} /><button className="btn pri w-full" disabled={sisa(event) <= 0} onClick={() => go("daftar")}>{sisa(event) <= 0 ? "Pendaftaran ditutup" : "Daftar Sekarang"}</button><button className="btn sec w-full" onClick={() => { setCtx(event.id); go("chat"); }}>Tanya AI Seputar Acara Ini</button></aside>
          </div>}
          {page === "daftar" && <Register user={user} e={event} submit={register} back={() => go("detail")} />}
          {page === "bayar" && <Pay r={regs.find((r) => r.kode === kode)} e={events.find((e) => e.id === regs.find((r) => r.kode === kode).eventId)} setToast={setToast} done={(bukti) => { setRegs((x) => x.map((r) => (r.kode === kode ? { ...r, bukti, status: "Menunggu verifikasi" } : r))); go("tiket"); setToast("Bukti terkirim, menunggu verifikasi"); }} />}
          {page === "tiket" && user && <div className="space-y-4 max-w-3xl mx-auto mt-4 anim-up"><h1 className="text-2xl font-extrabold">Tiket Saya</h1>
            {!regs.some((r) => r.nim === user?.nim) && <Empty title="Belum ada tiket" text="Tiket muncul setelah kamu mendaftar." label="Lihat kegiatan" onClick={() => go("home")} />}
            {regs.filter((r) => r.nim === user?.nim).map((r) => { const e = events.find((x) => x.id === r.eventId), ok = r.status === "Terverifikasi"; return <article key={r.kode} className="glass shine card-hover">
              <div className="p-5"><Badge c={ok ? "#07CA6B" : "#E89558"}>{r.status}</Badge><h2 className="text-xl font-bold mt-2">{e.judul}</h2><p className="text-sm">{r.nama} ({r.nim})</p><p className="text-sm mono text-gray-500">{tg(e.tgl)} • {e.lokasi}</p></div>
              <div className="border-t border-dashed border-gray-500 p-5 flex flex-wrap gap-4 items-center justify-between">{ok ? <QR code={r.kode} /> : <p className="text-sm">QR aktif setelah terverifikasi.</p>}<b className="mono">{r.kode}</b>
                {r.status === "Menunggu pembayaran" ? <button className="btn pri" onClick={() => { setKode(r.kode); go("bayar"); }}>Unggah bukti bayar</button> : <button className="btn sec" disabled={!ok} onClick={() => { save(r.kode + ".txt", `E-TICKET ${r.kode}\n${e.judul}\n${r.nama} (${r.nim})\n${tg(e.tgl)}, ${e.lokasi}`, "text/plain"); setToast("E-Ticket " + r.kode + " diunduh"); }}><Download size={16} />Unduh E-Ticket</button>}</div>
            </article>; })}</div>}
          {page === "chat" && <div className="glass p-4 max-w-3xl mx-auto mt-4 anim-up" style={{ height: "72vh" }}>{chat}</div>}
        </main>
        <footer className="text-center text-xs text-gray-500 pb-24">Portal Kegiatan Ormawa & UKM Terpadu<br /><button className="underline py-3 hover:text-white transition-colors" onClick={() => go("portal")}>Portal Panitia (/admin)</button></footer>
        {page !== "chat" && <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
          {float && <div className="glass p-3 anim-up" style={{ width: "min(360px,calc(100vw - 32px))", height: "min(480px,70vh)", background: "rgba(12,18,40,.94)" }}>{chat}</div>}
          <button className="btn pri pulse-ai" aria-expanded={float} onClick={() => setFloat(!float)}>{float ? <X size={18} /> : <MessageCircle size={18} />}{float ? "Tutup" : "Tanya AI"}</button></div>}
      </>}
      {toast && <div role="status" className="fixed top-20 left-4 right-4 sm:left-auto z-50 dark rounded-xl px-4 py-3 text-sm flex items-center gap-2 border border-white/15 anim-up"><Check size={16} className="text-emerald-400" />{toast}</div>}
    </div>
  </div>;
}

function Register({ e, submit, back, user }) {
  const F = [["nama", "Nama lengkap *"], ["nim", "NIM *"], ["prodi", "Program studi *"], ["angkatan", "Angkatan *"], ["email", "Email *"], ["wa", "Nomor WhatsApp *"]];
  const [d, setD] = useState({ nama: user.nama.startsWith("Mahasiswa ") ? "" : user.nama, nim: user.nim, prodi: "", angkatan: "", email: "", wa: "" }), [seen, setSeen] = useState({}), [step, setStep] = useState(0), [err, setErr] = useState("");
  const bad = (k) => { const v = d[k].trim(); if (!v) return "Wajib diisi"; if (k === "email" && !/^\S+@\S+\.\S+$/.test(v)) return "Format email belum benar"; if (k === "wa" && !/^(\+62|62|0)8\d{7,12}$/.test(v)) return "Contoh: 081234567890"; if (k === "angkatan" && !/^20\d{2}$/.test(v)) return "Isi 4 digit tahun"; return ""; };
  const part = step ? F.slice(4) : F.slice(0, 4);
  const next = () => {
    setSeen((s) => ({ ...s, ...Object.fromEntries(part.map(([k]) => [k, true])) }));
    if (part.some(([k]) => bad(k))) return;
    if (!step) return setStep(1);
    setErr(submit(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.trim()]))) || "");
  };
  return <div className="grid lg:grid-cols-3 gap-4 mt-4 anim-up">
    <div className="glass p-6 lg:col-span-2 space-y-4"><h1 className="text-2xl font-extrabold">{step ? "Kontak" : "Data mahasiswa"}</h1><p className="text-sm text-gray-600">Langkah <span className="mono">{step + 1}/2</span></p>
      {part.map(([k, l]) => <Field key={k} label={l} value={d[k]} readOnly={k === "nim"} error={seen[k] && bad(k)} onChange={(x) => setD({ ...d, [k]: x.target.value })} onBlur={() => setSeen((s) => ({ ...s, [k]: true }))} />)}
      {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
      <div className="flex gap-2 pt-2"><button className="btn sec" onClick={() => (step ? setStep(0) : back())}>Kembali</button><button className="btn pri" onClick={next}>{step ? (e.biaya ? "Lanjut ke pembayaran" : "Terbitkan E-Ticket") : "Lanjut"}</button></div></div>
    <aside className="glass p-5 self-start"><p className="text-sm text-gray-500">Nama di sertifikat</p><p className="text-2xl font-extrabold break-words mt-1">{d.nama || "Nama kamu"}</p><p className="mt-4 text-sm font-bold">{e.judul}</p><p className="mono text-blue-400 mt-1">{rp(e.biaya)}</p></aside>
  </div>;
}

function Pay({ e, r, done, setToast }) {
  const [file, setFile] = useState(null), [err, setErr] = useState("");
  const pick = (f) => { if (!f) return; if (!/^(image\/|application\/pdf)/.test(f.type) || f.size > 5e6) { setFile(null); return setErr("Gunakan gambar atau PDF maksimal 5 MB, lalu pilih ulang."); } setErr(""); setFile(f); };
  const rek = "1234567890";
  return <div className="glass p-6 max-w-xl mx-auto mt-4 space-y-4 anim-up"><h1 className="text-2xl font-extrabold">Pembayaran</h1><p>{e.judul}<br /><b className="mono text-2xl">{rp(e.biaya)}</b></p>
    <div className="flex flex-wrap gap-4 items-center"><QR code={"QRIS" + r.kode} /><div className="space-y-1"><p className="text-sm text-gray-500">Bank contoh, a.n. Bendahara {e.org}</p><b className="mono text-lg block">{rek}</b><button className="btn sec" onClick={() => navigator.clipboard.writeText(rek).then(() => setToast("Nomor rekening disalin"), () => setToast("Gagal menyalin, salin manual"))}><Copy size={16} />Salin</button></div></div>
    <label className="block border-2 border-dashed border-gray-500 rounded-2xl p-6 text-center cursor-pointer hover:border-blue-400 transition-colors" onDragOver={(x) => x.preventDefault()} onDrop={(x) => { x.preventDefault(); pick(x.dataTransfer.files[0]); }}><Upload className="mx-auto mb-2" />Seret bukti bayar ke sini atau pilih berkas<input type="file" accept="image/*,application/pdf" className="block mx-auto mt-3 text-sm" onChange={(x) => pick(x.target.files[0])} /></label>
    {file && <p className="mono text-sm break-all">{file.name} ({Math.ceil(file.size / 1024)} KB)</p>}{err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
    <button className="btn pri w-full" disabled={!file} onClick={() => done({ name: file.name, size: file.size, url: URL.createObjectURL(file), type: file.type })}>Kirim bukti bayar</button></div>;
}

function Admin({ events, setEvents, regs, setRegs, faqs, setFaqs, queue, setQueue, tab, setTab, setToast, exit, who, start, orgs, setOrgs, accounts, setAccounts, students, sup }) {
  const blankF = { q: "", keys: "", a: "" }, blankE = { judul: "", org: start === "Semua" ? "HMTI" : start, tgl: "", lokasi: "", biaya: 0, kuota: 50, desk: "" };
  const [org, setOrg] = useState(start), [f, setF] = useState(blankF), [g, setG] = useState(blankE), [s, setS] = useState(""), [proof, setProof] = useState(null), [del, setDel] = useState(null), [err, setErr] = useState("");
  const evs = events.filter((e) => org === "Semua" || e.org === org);
  const rows = regs.filter((r) => evs.some((e) => e.id === r.eventId));
  const shown = rows.filter((r) => (r.nama + r.nim + r.kode).toLowerCase().includes(s.toLowerCase()));
  const total = evs.reduce((n, e) => n + e.terisi, 0), wait = rows.filter((r) => r.status.startsWith("Menunggu")).length;
  const title = (id) => events.find((e) => e.id === id).judul;
  const saveFaq = () => {
    if (!f.q.trim() || !f.a.trim()) return setErr("Pertanyaan dan jawaban wajib diisi.");
    setFaqs((x) => (f.id ? x.map((v) => (v.id === f.id ? f : v)) : [...x, { ...f, org: sup ? f.org || null : start, id: Date.now() }]));
    if (f.from) setQueue((x) => x.filter((v) => v.id !== f.from));
    setF(blankF); setErr(""); setToast("FAQ tersimpan, chatbot diperbarui");
  };
  const saveEvent = () => {
    const old = events.find((e) => e.id === g.id), min = old ? old.terisi : 1;
    if (!g.judul.trim() || !g.tgl || !g.lokasi.trim() || +g.kuota < min || +g.biaya < 0) return setErr(`Lengkapi judul, tanggal, lokasi. Kuota minimal ${min}, biaya tidak boleh negatif.`);
    const kat = cariOrg(orgs, g.org).kat;
    const data = { skp: 1, dress: "Bebas sopan", syarat: "Mahasiswa aktif", rundown: ["Jadwal menyusul"], terisi: 0, ...g, kat, biaya: +g.biaya, kuota: +g.kuota };
    setEvents((x) => (g.id ? x.map((v) => (v.id === g.id ? data : v)) : [...x, { ...data, id: Date.now() }]));
    setG(blankE); setErr(""); setToast("Kegiatan tersimpan");
  };
  const csv = () => {
    const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const data = [["Kode", "Nama", "NIM", "Prodi", "Angkatan", "Email", "WhatsApp", "Kegiatan", "Status"], ...shown.map((r) => [r.kode, r.nama, r.nim, r.prodi, r.angkatan, r.email, r.wa, title(r.eventId), r.status])];
    save("rekap-pendaftar.csv", "\ufeff" + data.map((r) => r.map(cell).join(",")).join("\n"), "text/csv"); setToast("CSV diekspor");
  };
  return <div className="md:flex min-h-screen">
    <aside className="dark p-3 md:w-64 flex md:flex-col gap-2 overflow-x-auto border-b md:border-b-0 md:border-r border-white/10">
      <strong className="p-2 hidden md:block text-lg">Portal Panitia</strong>
      {[["dash", "Dashboard & FAQ", LayoutDashboard], ["daftar", "Pendaftar & Pembayaran", Users], ["acara", "Kegiatan", Calendar], ...(sup ? [["db", "Persetujuan & Database", Shield]] : [])].map(([id, l, I]) => <button key={id} className={"btn justify-start whitespace-nowrap " + (tab === id ? "pri" : "ghost")} onClick={() => { setTab(id); setErr(""); }}><I size={16} />{l}</button>)}
      <button className="btn sec md:mt-auto whitespace-nowrap" onClick={exit}>Lihat situs publik</button>
    </aside>
    <main className="flex-1 p-4 space-y-4 min-w-0 anim-up">
      <div className="glass p-3 flex justify-between items-center gap-2"><b>{sup ? "Superadmin Kampus" : "Admin " + start}</b>{who}</div>
      {sup && <select className="in" style={{ maxWidth: 260 }} aria-label="Filter organisasi" value={org} onChange={(e) => setOrg(e.target.value)}>{["Semua", ...orgs.map((o) => o.nama)].map((o) => <option key={o} value={o}>{o === "Semua" ? "Semua Ormawa/UKM" : o}</option>)}</select>}
      <div className="glass grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">{[["Total pendaftar", total], ["Menunggu verifikasi", wait], ["Terverifikasi", total - wait], ["Sisa kuota", evs.reduce((n, e) => n + sisa(e), 0)]].map(([l, v]) => <div key={l} className="p-4"><p className="text-sm text-gray-600">{l}</p><b className="mono text-3xl mt-1 block">{v}</b></div>)}</div>
      {tab === "dash" && <div className="grid lg:grid-cols-3 gap-4">
        <section className="glass p-5 lg:col-span-2 space-y-3"><h2 className="font-bold text-lg">FAQ Knowledge Base</h2>
          <Field label="Pertanyaan" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /><Field label="Kata kunci" value={f.keys} onChange={(e) => setF({ ...f, keys: e.target.value })} /><Field label="Jawaban" value={f.a} onChange={(e) => setF({ ...f, a: e.target.value })} />
          {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}<button className="btn pri" onClick={saveFaq}>{f.id ? "Simpan perubahan" : "Tambah FAQ"}</button>{(f.id || f.from) && <button className="btn sec ml-2" onClick={() => setF(blankF)}>Batal</button>}
          <div className="overflow-x-auto pt-2"><table className="w-full text-sm"><tbody>{faqs.filter((x) => sup || x.org === start).map((x) => <tr key={x.id} className="border-t border-white/10"><td className="py-3 pr-2"><b>{x.q}</b><br /><span className="text-gray-500">{x.a}</span></td><td className="whitespace-nowrap text-right"><button className="btn ghost" aria-label="Ubah FAQ" onClick={() => setF(x)}><Pencil size={16} /></button><button className="btn ghost" aria-label="Hapus FAQ" onClick={() => (del === x.id ? setFaqs((v) => v.filter((y) => y.id !== x.id)) : setDel(x.id))}>{del === x.id ? "Yakin?" : <Trash2 size={16} />}</button></td></tr>)}</tbody></table></div>
          {!faqs.some((x) => sup || x.org === start) && <p className="text-sm text-gray-500">Belum ada FAQ. Isi formulir di atas untuk menambahkan.</p>}</section>
        <div className="space-y-4"><section className="glass p-5 space-y-3"><h2 className="font-bold text-lg">Belum Terjawab</h2>{!queue.some((x) => sup || x.org === start) && <p className="text-sm text-gray-500">Semua pertanyaan sudah ditindaklanjuti.</p>}{queue.filter((x) => sup || x.org === start).map((x) => <div key={x.id} className="text-sm border-t border-white/10 pt-3"><p>{x.q}</p><button className="btn sec mt-2" onClick={() => setF({ q: x.q, keys: "", a: "", from: x.id, org: x.org })}>Tindak lanjut</button></div>)}</section>
          <section className="glass p-5 space-y-3"><h2 className="font-bold text-lg">Kuota Kegiatan</h2>{evs.map((e) => <div key={e.id}><p className="text-sm mb-1">{e.judul}</p><Bar e={e} /></div>)}</section></div>
      </div>}
      {tab === "daftar" && <section className="glass p-5 space-y-3">
        <div className="flex flex-wrap gap-2"><input className="in flex-1" aria-label="Cari pendaftar" placeholder="Cari nama, NIM, atau kode" value={s} onChange={(e) => setS(e.target.value)} /><button className="btn sec" disabled={!shown.length} onClick={csv}>Ekspor CSV</button></div>
        {!shown.length ? <Empty title="Tidak ada pendaftar" text="Ubah pencarian atau filter organisasi." label="Reset" onClick={() => { setS(""); setOrg("Semua"); }} /> : <div className="overflow-x-auto"><table className="w-full text-sm whitespace-nowrap"><thead><tr className="text-left text-gray-500">{["Peserta", "Kegiatan", "Status", "Aksi"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{shown.map((r) => <tr key={r.kode} className="border-t border-white/10"><td className="p-2"><b>{r.nama}</b><br /><span className="mono text-xs text-gray-500">{r.nim} / {r.kode}</span></td><td className="p-2">{title(r.eventId)}</td><td className="p-2">{r.status}</td><td className="p-2">{r.bukti && <button className="btn sec mr-2" onClick={() => setProof(r)}>Lihat bukti</button>}{!sup && r.status === "Menunggu verifikasi" && <button className="btn pri" onClick={() => { setRegs((x) => x.map((v) => (v.kode === r.kode ? { ...v, status: "Terverifikasi" } : v))); setToast("Terverifikasi, E-Ticket aktif"); }}>Verifikasi</button>}</td></tr>)}</tbody></table></div>}
        {proof && <div className="border-t border-white/10 pt-3 space-y-2"><p className="mono text-sm break-all">{proof.nama}: {proof.bukti.name} ({Math.ceil(proof.bukti.size / 1024)} KB)</p>{!proof.bukti.url ? <p className="text-sm text-gray-500">Data contoh, tidak ada berkas asli.</p> : proof.bukti.type === "application/pdf" ? <a className="underline" href={proof.bukti.url} target="_blank" rel="noreferrer">Buka PDF</a> : <img src={proof.bukti.url} alt="Bukti bayar" className="max-h-80 rounded-xl" />}<button className="btn sec" onClick={() => setProof(null)}>Tutup</button></div>}
      </section>}
      {sup && tab === "db" && <section className="glass p-5 space-y-3"><h2 className="font-bold text-lg">Pengajuan Ormawa/UKM</h2>
        {!accounts.some((a) => a.status === "Menunggu") && <p className="text-sm text-gray-500">Tidak ada pengajuan yang menunggu.</p>}
        {accounts.filter((a) => a.status === "Menunggu").map((a) => <div key={a.org} className="flex flex-wrap justify-between items-center gap-2 text-sm p-3 rounded-xl bg-white"><span><b>{a.org}</b><br />{a.email}</span><span className="flex gap-2"><button className="btn pri" onClick={() => { setAccounts((x) => x.map((v) => (v.org === a.org ? { ...v, status: "Disetujui" } : v))); setOrgs((x) => [...x, { nama: a.org, kat: a.kat }]); setToast(a.org + " disetujui"); }}>Setujui</button><button className="btn sec" onClick={() => { setAccounts((x) => x.filter((v) => v.org !== a.org)); setToast("Pengajuan ditolak"); }}>Tolak</button></span></div>)}
        <h2 className="font-bold text-lg pt-2">Seluruh database</h2><p className="mono text-sm text-gray-500">Kegiatan: {events.length} | Pendaftaran: {regs.length} | FAQ: {faqs.length} | Akun mahasiswa: {students.length} | Akun panitia: {accounts.length}</p>
        <div className="overflow-x-auto"><table className="w-full text-sm whitespace-nowrap"><tbody>{accounts.map((a) => <tr key={a.org} className="border-t border-white/10"><td className="py-2.5 pr-3">{a.org}</td><td className="pr-3 text-gray-500">{a.email}</td><td>{a.status}</td></tr>)}</tbody></table></div></section>}
      {tab === "acara" && <div className="grid lg:grid-cols-2 gap-4">
        {!sup && <section className="glass p-5 space-y-3"><h2 className="font-bold text-lg">{g.id ? "Ubah kegiatan" : "Tambah kegiatan"}</h2>
          <p className="text-sm text-gray-500">Penyelenggara: <b className="text-white">{start}</b></p>
          {[["judul", "Judul"], ["tgl", "Tanggal", "date"], ["lokasi", "Lokasi"], ["biaya", "Biaya (Rp)", "number"], ["kuota", "Kuota", "number"], ["desk", "Deskripsi"]].map(([k, l, t]) => <Field key={k} label={l} type={t || "text"} value={g[k]} onChange={(e) => setG({ ...g, [k]: e.target.value })} />)}
          {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}<button className="btn pri" onClick={saveEvent}>Simpan kegiatan</button>{g.id && <button className="btn sec ml-2" onClick={() => setG(blankE)}>Batal</button>}</section>}
        <section className="glass p-5 self-start space-y-2">{!evs.length && <p className="text-sm text-gray-500">Belum ada kegiatan. Tambahkan lewat formulir Tambah kegiatan.</p>}{evs.map((e) => <div key={e.id} className="flex justify-between items-center gap-2 border-b border-white/10 py-2.5 text-sm"><span>{e.judul}</span>{sup ? <span className="text-gray-500">{e.org}</span> : <button className="btn sec" onClick={() => setG(e)}>Ubah</button>}</div>)}</section>
      </div>}
    </main>
  </div>;
}

function Landing({ events, orgs, go, open }) {
  const near = [...events].sort((a, b) => a.tgl.localeCompare(b.tgl)).slice(0, 3);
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
        <div className="glass shine card-hover p-6 space-y-4 border-blue-400/30">
          <div className="flex justify-between items-center">
            <Badge c="#1856FF">Sorotan Terdekat</Badge>
            <span className="mono text-xs text-blue-300 font-bold">{feat.org}</span>
          </div>
          <div>
            <h2 className="text-xl font-extrabold leading-snug">{feat.judul}</h2>
            <p className="text-sm text-gray-500 mt-1.5 line-clamp-2">{feat.desk}</p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-gray-500 mono">
            <span className="inline-flex items-center gap-1"><Calendar size={14} className="text-blue-400" /> {tg(feat.tgl)}</span>
            <span className="inline-flex items-center gap-1"><MapPin size={14} className="text-blue-400" /> {feat.lokasi}</span>
            <span className="inline-flex items-center gap-1"><Award size={14} className="text-amber-300" /> {feat.skp} SKP</span>
          </div>
          <Bar e={feat} />
          <div className="flex justify-between items-center pt-2 border-t border-white/10">
            <b className="mono text-xl text-blue-300">{rp(feat.biaya)}</b>
            <button className="btn pri" onClick={() => open(feat.id)}>Ikuti Acara</button>
          </div>
        </div>
      </div>}
    </section>

    <section className="grid md:grid-cols-3 gap-4">{[[Users, "Satu Pintu Semua Ormawa & UKM", "Himpunan, BEM, dan UKM dalam satu katalog terpusat."], [MessageCircle, "AI Chatbot FAQ 24/7", "Tanya biaya, jadwal, dan syarat kapan saja secara instan."], [Ticket, "E-Ticket Digital Instan", "Acara gratis langsung terbit, berbayar otomatis setelah verifikasi."]].map(([I, t, d], idx) => <div key={t} className={`glass card-hover p-6 anim-up d-${idx + 1}`}><div className="w-11 h-11 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center"><I size={22} className="text-blue-400" /></div><h2 className="font-bold text-lg mt-4">{t}</h2><p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{d}</p></div>)}</section>

    <section className="glass p-6 anim-up d-3">
      <div className="flex justify-between items-center mb-3"><h2 className="text-xl font-bold">Acara terdekat</h2><span className="text-xs mono text-gray-500">Klik untuk detail</span></div>
      {near.map((e) => <button key={e.id} className="w-full flex flex-wrap justify-between items-center gap-2 text-left py-3.5 px-3 rounded-xl hover:bg-white/10 transition-all border-b border-white/10" onClick={() => open(e.id)}><span><b className="block text-base">{e.judul}</b><span className="text-sm text-gray-600">{e.org} • {e.lokasi}</span></span><span className="mono text-sm text-right"><span className="block">{tg(e.tgl)}</span><span className="text-blue-400 font-bold">{rp(e.biaya)}</span></span></button>)}
      <button className="btn sec mt-5" onClick={() => go("home")}>Lihat semua kegiatan <ArrowRight size={15} /></button>
    </section>
  </div>;
}

function Login({ login, students, setStudents }) {
  const [baru, setBaru] = useState(false), [d, setD] = useState({ nama: "", nim: "", pw: "" }), [err, setErr] = useState("");
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value }), enter = (e) => e.key === "Enter" && submit();
  const masuk = (u) => login({ role: "mhs", nim: u.nim, nama: u.nama });
  const submit = () => {
    const nim = d.nim.trim().toUpperCase(), ada = students.find((x) => x.nim === nim);
    if (!nim || d.pw.length < 6 || (baru && !d.nama.trim())) return setErr("Lengkapi data. Kata sandi minimal 6 karakter.");
    if (!baru) return ada && ada.pw === d.pw ? masuk(ada) : setErr("NIM atau kata sandi salah.");
    if (ada) return setErr("NIM sudah terdaftar. Silakan masuk.");
    const u = { nim, nama: d.nama.trim(), pw: d.pw };
    setStudents((x) => [...x, u]); masuk(u);
  };
  return <div className="glass max-w-md mx-auto mt-8 p-6 space-y-4 anim-up"><h1 className="text-2xl font-extrabold">Masuk Akun</h1>
    <div className="grid grid-cols-2 gap-2">{[[false, "Masuk"], [true, "Daftar"]].map(([v, l]) => <button key={l} aria-pressed={baru === v} className={"btn " + (baru === v ? "pri" : "sec")} onClick={() => { setBaru(v); setErr(""); }}>{l}</button>)}</div>
    {baru && <Field label="Nama lengkap" value={d.nama} onChange={set("nama")} onKeyDown={enter} />}
    <Field label="NIM" value={d.nim} onChange={set("nim")} onKeyDown={enter} /><Field label="Kata Sandi" type="password" value={d.pw} onChange={set("pw")} onKeyDown={enter} />
    {err && <p role="alert" className="text-sm" style={{ color: "#FF8FA3" }}>{err}</p>}
    <button className="btn pri w-full" onClick={submit}>{baru ? "Daftar & Masuk" : "Masuk"}</button>
    <button className="btn sec w-full" onClick={() => masuk(MHS)}>Masuk Demo Mahasiswa</button></div>;
}

function Portal({ login, accounts, setAccounts, orgs }) {
  const [mode, setMode] = useState("org"), [d, setD] = useState({ org: "", jenis: "Himpunan", email: "", pw: "" }), [msg, setMsg] = useState("");
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value }), enter = (e) => e.key === "Enter" && submit();
  const masuk = (a) => login({ role: "admin", org: a.org, email: a.email, nama: "Panitia " + a.org });
  const submit = () => {
    const email = d.email.trim().toLowerCase(), nama = rapi(d.org);
    if (!/^\S+@\S+\.\S+$/.test(email) || d.pw.length < 6) return setMsg("Isi email valid dan kata sandi minimal 6 karakter.");
    if (mode === "super") return email === SUPER.email && d.pw === "super123" ? login(SUPER) : setMsg("Email atau kata sandi salah.");
    const ada = accounts.find((a) => a.org.toLowerCase() === nama.toLowerCase());
    if (mode === "org") {
      if (!ada || ada.email !== email || ada.pw !== d.pw) return setMsg("Organisasi, email, atau kata sandi salah.");
      return ada.status === "Disetujui" ? masuk(ada) : setMsg("Pengajuan masih menunggu persetujuan Superadmin.");
    }
    if (nama.length < 3 || nama.toLowerCase() === "semua") return setMsg("Nama Ormawa/UKM minimal 3 karakter.");
    if (ada || cariOrg(orgs, nama)) return setMsg("Organisasi sudah terdaftar atau sedang diajukan.");
    setAccounts((x) => [...x, { org: nama, kat: { Himpunan: H, BEM: B, UKM: "UKM Lainnya" }[d.jenis], email, pw: d.pw, status: "Menunggu" }]);
    setMsg("Pengajuan terkirim. Tunggu persetujuan Superadmin.");
  };
  return <div className="glass max-w-md mx-auto mt-8 p-6 space-y-4 anim-up"><h1 className="text-2xl font-extrabold">Portal Panitia & Pengelola Database</h1>
    <div className="flex flex-wrap gap-2">{[["org", "Admin Ormawa/UKM"], ["super", "Superadmin Kampus"], ["baru", "Ajukan Ormawa/UKM"]].map(([k, l]) => <button key={k} aria-pressed={mode === k} className={"btn " + (mode === k ? "pri" : "sec")} onClick={() => { setMode(k); setMsg(""); }}>{l}</button>)}</div>
    {mode !== "super" && <><Field label="Nama Ormawa/UKM" list={mode === "org" ? "daftar-org" : undefined} autoComplete="off" value={d.org} onChange={set("org")} onKeyDown={enter} /><datalist id="daftar-org">{orgs.map((o) => <option key={o.nama} value={o.nama} />)}</datalist></>}
    {mode === "baru" && <label className="block text-sm font-bold">Kategori Organisasi<select className="in mt-1.5" value={d.jenis} onChange={set("jenis")}>{["Himpunan", "BEM", "UKM"].map((o) => <option key={o}>{o}</option>)}</select></label>}
    <Field label="Email" type="email" value={d.email} onChange={set("email")} onKeyDown={enter} /><Field label="Kata Sandi" type="password" value={d.pw} onChange={set("pw")} onKeyDown={enter} />
    {msg && <p role="status" className="text-sm">{msg}</p>}
    <button className="btn pri w-full" onClick={submit}>{mode === "baru" ? "Kirim pengajuan" : "Masuk"}</button>
    {mode !== "baru" && <button className="btn sec w-full" onClick={() => (mode === "super" ? login(SUPER) : masuk(AKUN[0]))}>{mode === "super" ? "Demo Superadmin" : "Demo Admin HMTI"}</button>}</div>;
}
Cara Menerapkannya:
Ganti isi frontend/src/PortalOrmawa.jsx di VS Code dengan kode di atas lalu simpan (Ctrl + S).

Jalankan perintah berikut di terminal VS Code (C:\SISTEM INFORMASI):

PowerShell
docker cp ./frontend/src/PortalOrmawa.jsx ormawa_frontend:/app/src/PortalOrmawa.jsx
Segarkan halaman http://localhost:5173/ (Ctrl + Shift + R) untuk langsung melihat animasi dan kartu sorotan barunya!

hehe bagus 
Syukurlah kalau suka! Dari tampilannya sekarang udah kelihatan jauh lebih hidup, rapi, dan punya dimensi—kartu kegiatannya juga langsung enak dibaca dengan badge SKP, status kuota, dan efek glass yang pas.

Kalau nanti mau lanjut nyambungin ke backend/database PostgreSQL atau ada fitur kecil yang pengen ditambahin lagi, kabarin aja ya!

ini mau aku up ke github 
Mantap! Sebelum di-push ke GitHub, pastikan file sensitif seperti .env (yang berisi password database dan JWT_SECRET) serta folder node_modules tidak ikut terunggah.

Ikuti langkah-langkah berikut di terminal VS Code (C:\SISTEM INFORMASI):

1. Buat File .gitignore di Folder Utama Proyek
Buat file baru bernama .gitignore di folder paling luar (C:\SISTEM INFORMASI\.gitignore) agar Git mengabaikan file rahasia dan folder berat:

Code snippet
node_modules/
.env
backend/.env
frontend/.env
backend/uploads/*
!backend/uploads/.gitkeep
dist/
.DS_Store
(Simpan file dengan Ctrl + S.)

2. Buat Repository Baru di GitHub
Buka GitHub di browser dan login ke akunmu.

Isi Repository name (misalnya: portal-kegiatan-ormawa).

Pilih Public atau Private, jangan centang Add a README file (biar tidak bentrok saat push pertama), lalu klik Create repository.

Salin URL repository yang muncul (contoh: [https://github.com/username-kamu/portal-kegiatan-ormawa.git](https://github.com/username-kamu/portal-kegiatan-ormawa.git)).

3. Inisialisasi Git & Push dari Terminal VS Code
Jalankan perintah berikut secara berurutan di terminal VS Code (C:\SISTEM INFORMASI):

PowerShell
git init
git add .
git status
(Pastikan di daftar hijau git status tidak ada file .env atau folder node_modules.)

Lanjutkan dengan commit dan push ke GitHub:

PowerShell
git commit -m "Initial commit: Portal Kegiatan Ormawa & UKM Terpadu"
git branch -M main
git remote add origin https://github.com/USERNAME-KAMU/NAMA-REPO-KAMU.git
git push -u origin main
(Ganti URL [https://github.com/](https://github.com/)... dengan URL repository GitHub yang tadi kamu salin.)

Kalau muncul pesan error saat menjalankan perintah git (misalnya Author identity unknown atau gagal login GitHub), langsung paste pesan error-nya ke sini ya!

nama projectnya apa ya yang bagus 
Berikut beberapa pilihan nama repository GitHub yang pas buat proyek Portal Kegiatan Ormawa & UKM Terpadu milikmu, tinggal pilih sesuai gaya yang paling kamu suka:

Simpel & Deskriptif (Paling aman untuk portofolio / tugas kuliah):

portal-kegiatan-ormawa

sistem-informasi-ormawa-ukm

ormawa-event-hub

campus-org-portal

Modern & Catchy (Berasa produk startup kampus):

ormawahub

kampusku-events

sirkel-kampus

ukm-connect

Deskriptif Lengkap (Bagus kalau dosen atau rekruter langsung lihat):

portal-ormawa-ukm-terpadu

fullstack-ormawa-event-portal

Rekomendasi paling pas dan gampang dicari: portal-kegiatan-ormawa atau ormawa-event-hub. Setelah repo-nya dibuat, jangan lupa tambahin deskripsi singkat di GitHub-nya, misalnya: "Platform terpadu pendaftaran kegiatan Ormawa & UKM kampus dengan E-Ticket QR dan AI Chatbot FAQ."

ormahub bagus ish
Pilihan yang cakep! ormawahub singkat, catchy, gampang diingat, dan langsung nyambung sama fungsi webnya sebagai pusat kegiatan Ormawa & UKM.

Biar makin rapi pas nanti orang buka GitHub kamu, ini siap-pakai untuk diisi di halaman pembuatan repository baru di GitHub:

Repository name: ormawahub

Description: Portal Kegiatan Ormawa & UKM Terpadu dengan E-Ticket QR Instan dan AI Chatbot FAQ 24/7.

Setelah repo-nya jadi, kamu tinggal jalankan perintah git remote add origin [https://github.com/USERNAME-KAMU/ormawahub.git](https://github.com/USERNAME-KAMU/ormawahub.git) dan git push -u origin main di terminal VS Code!

aku tertarik buat kasih favicon biar nggak flat sama nama di tab nya jadi ORMAWAHUB
Kamu bisa langsung memasang favicon bergaya gradient biru-ungu dengan huruf O (atau ikon kilau/bintang) dalam format SVG langsung di dalam frontend/index.html—tanpa perlu repot bikin file gambar eksternal—sekaligus mengubah judul tab menjadi ORMAWAHUB.

Perbarui frontend/index.html:
Buka file frontend/index.html di VS Code, ganti isinya dengan kode berikut, lalu tekan Ctrl + S:

HTML
<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ORMAWAHUB</title>
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231856FF'/%3E%3Cstop offset='100%25' stop-color='%236366F1'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='18' fill='url(%23g)'/%3E%3Ccircle cx='32' cy='32' r='14' fill='none' stroke='%23FFFFFF' stroke-width='6'/%3E%3Ccircle cx='47' cy='17' r='4' fill='%23F59E0B'/%3E%3C/svg%3E" />
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body class="bg-[#070B19] text-white antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
Verification: File frontend/index.html tersimpan tanpa tanda titik putih di editor VS Code.

Salin ke Container Docker:
Jalankan perintah berikut di terminal VS Code (C:\SISTEM INFORMASI):

PowerShell
docker cp ./frontend/index.html ormawa_frontend:/app/index.html
Verification: Perintah selesai tanpa pesan error.

Refresh Browser:
Buka tab http://localhost:5173/ lalu tekan Ctrl + Shift + R.
Verification: Tab browser menampilkan ikon kotak biru-ungu dengan huruf O serta titik aksen emas di pojok kanan atasnya, dan teks judul tab berubah menjadi ORMAWAHUB.

ini kalau mau di push di github mengulangi yang awal tadi nggak 
Nggak perlu mengulangi semuanya dari awal! Tergantung apakah kamu tadi sudah sempat melakukan git push pertama atau belum:

1. Kalau Tadi Belum Sempat git init & git push
Langsung pakai panduan yang awal tadi (buat .gitignore, git init, git add ., git commit, git remote add origin, lalu git push -u origin main). Semua perubahan terbaru (PortalOrmawa.jsx yang sudah ada animasinya + index.html dengan favicon ORMAWAHUB) akan langsung ikut terunggah sekalian.

2. Kalau Tadi Sudah Sempat Push ke GitHub
Kamu cukup menjalankan 3 perintah singkat ini saja di terminal VS Code (C:\SISTEM INFORMASI) untuk memperbarui kode di GitHub:

PowerShell
git add .
git commit -m "Update UI animasi dan favicon ORMAWAHUB"
git push
Setelah selesai, halaman repository ormawahub di GitHub kamu otomatis ter-update dengan versi tampilan yang terbaru!

tamabhin readme nggak sih 
Perlu banget! Menambahkan README.md bikin repository ormawahub kelihatan jauh lebih profesional, rapi, dan gampang dipahami oleh dosen, teman kelompok, atau rekruter yang mampir ke profil GitHub-mu.

Selain itu, terlihat di daftar file repository kamu bahwa file .env ikut terunggah ke GitHub publik (Public). Sebaiknya hapus .env dari GitHub agar kredensial database dan JWT_SECRET tidak terekspos ke publik.   
image.jpg

1. Buat README.md di Folder Utama Proyek
Buat file baru bernama README.md di folder paling luar (C:\SISTEM INFORMASI\README.md), lalu isi dengan templat berikut dan simpan (Ctrl + S):

Markdown
# ORMAWAHUB

Portal Kegiatan Ormawa & UKM Terpadu dengan E-Ticket QR Instan dan AI Chatbot FAQ 24/7.

## Fitur Utama

* **Katalog Kegiatan Terpadu:** Pencarian dan filter kegiatan dari Himpunan, BEM Fakultas, maupun UKM lengkap dengan indikator sisa kuota dan poin SKP.
* **Pendaftaran & E-Ticket QR Instan:** Pendaftaran dua langkah untuk mahasiswa dengan penerbitan E-Ticket digital otomatis (langsung terbit untuk acara gratis, atau setelah verifikasi bukti bayar untuk acara berbayar).
* **AI Chatbot FAQ 24/7:** Asisten virtual berbasis *knowledge base* yang menjawab pertanyaan seputar biaya, jadwal, lokasi, dan syarat acara, serta meneruskan pertanyaan baru ke Admin Humas.
* **Portal Panitia & Superadmin:** Dashboard pengelolaan kegiatan, verifikasi bukti pembayaran, manajemen FAQ chatbot, persetujuan Ormawa/UKM baru, hingga ekspor rekap pendaftar ke format CSV.

## Teknologi yang Digunakan

* **Frontend:** React, Vite, Tailwind CSS, Lucide Icons
* **Backend:** Node.js, Express.js, Prisma ORM
* **Database:** PostgreSQL, Adminer
* **Deployment / Container:** Docker & Docker Compose

## Cara Menjalankan Proyek (Docker)

1. Salin konfigurasi environment:
   ```bash
   cp .env.example .env
Jalankan seluruh layanan dengan Docker Compose:

Bash
docker-compose up -d --build
Akses aplikasi melalui browser:

Frontend Web: http://localhost:5173

Backend API: http://localhost:4000

Database Adminer: http://localhost:8081

Akun Demo
Mahasiswa: NIM A11.2024.15801 | Sandi demo123

Admin HMTI: Email panitia.hmti@example.ac.id | Sandi demo123

Superadmin Kampus: Email superadmin@example.ac.id | Sandi super123


---

### 2. Amankan File `.env` & Push `README.md` ke GitHub
Jalankan perintah berikut di terminal VS Code (`C:\SISTEM INFORMASI`) untuk menghapus `.env` dari pelacakan GitHub (tanpa menghapus file `.env` asli di komputermu) sekaligus mengunggah `README.md`:

```powershell
git rm --cached .env
git add .gitignore README.md
git commit -m "Docs: tambah README.md dan hapus .env dari repositori publik"
git push
Setelah selesai, segarkan halaman ormawahub di GitHub—tampilan dokumentasi lengkapnya akan langsung muncul rapi di halaman utama repository!
Skip to the latest Gemini result
