const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_ormawa_2026';

app.use(cors());
app.use(express.json());

// Setup folder upload bukti transfer
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`)
});
const upload = multer({ storage });

// Middleware Autentikasi & Role
const auth = (roles = []) => (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token tidak ditemukan' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (roles.length && !roles.includes(decoded.role)) {
      return res.status(403).json({ error: 'Akses ditolak' });
    }
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Token tidak valid' });
  }
};

// ================= AUTH MAHASISWA & ADMIN =================
app.post('/api/auth/mahasiswa/login', async (req, res) => {
  const { nim, password } = req.body;
  const mhs = await prisma.mahasiswa.findUnique({ where: { nim } });
  if (!mhs || !(await bcrypt.compare(password, mhs.password_hash))) {
    return res.status(401).json({ error: 'NIM atau kata sandi salah' });
  }
  const token = jwt.sign({ id: mhs.id_mahasiswa, role: 'mahasiswa', nim: mhs.nim }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, user: { id: mhs.id_mahasiswa, nama: mhs.nama_mahasiswa, nim: mhs.nim, prodi: mhs.program_studi } });
});

app.post('/api/auth/admin/login', async (req, res) => {
  const { email, password } = req.body;
  // Cek Superadmin
  if (email === 'superadmin@example.ac.id' && password === 'super123') {
    const token = jwt.sign({ role: 'superadmin', email }, JWT_SECRET, { expiresIn: '1d' });
    return res.json({ token, user: { role: 'superadmin', nama: 'Superadmin Kampus', email } });
  }
  const ormawa = await prisma.ormawa.findUnique({ where: { email_admin: email } });
  if (!ormawa || !(await bcrypt.compare(password, ormawa.password_hash))) {
    return res.status(401).json({ error: 'Email atau kata sandi admin salah' });
  }
  if (ormawa.status_approval !== 'APPROVED') {
    return res.status(403).json({ error: 'Akun Ormawa masih menunggu persetujuan Superadmin' });
  }
  const token = jwt.sign({ id: ormawa.id_ormawa, role: 'admin_ormawa', nama_ormawa: ormawa.nama_ormawa }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, user: { id: ormawa.id_ormawa, role: 'admin_ormawa', nama_ormawa: ormawa.nama_ormawa, email } });
});

// ================= KATALOG & DETAIL EVENT (FR-01, FR-02) =================
app.get('/api/events', async (_, res) => {
  const events = await prisma.event.findMany({
    include: { ormawa: true, _count: { select: { pendaftaran: true } } },
    orderBy: { id_event: 'asc' }
  });
  res.json(events);
});

app.post('/api/events', auth(['admin_ormawa']), async (req, res) => {
  const event = await prisma.event.create({
    data: { ...req.body, id_ormawa: req.user.id, kuota: Number(req.body.kuota), biaya: Number(req.body.biaya) }
  });
  res.json(event);
});

// ================= AI CHATBOT FAQ 24/7 (FR-03, FR-04) =================
app.post('/api/chatbot/ask', async (req, res) => {
  const { question } = req.body;
  const faqs = await prisma.faqKnowledgeBase.findMany({ include: { ormawa: true } });
  const qLower = question.toLowerCase();

  // Pencocokan kata kunci cerdas (NLP Intent Matching)
  let bestMatch = null;
  let highestScore = 0;
  for (const faq of faqs) {
    const words = faq.pertanyaan.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 3);
    const score = words.filter(w => qLower.includes(w)).length;
    if (score > highestScore) {
      highestScore = score;
      bestMatch = faq;
    }
  }

  if (bestMatch && highestScore >= 1) {
    return res.json({ found: true, answer: bestMatch.jawaban, source: bestMatch.ormawa?.nama_ormawa || 'Umum' });
  }

  // Fallback: Simpan ke daftar pertanyaan belum terjawab untuk Admin Humas
  await prisma.unansweredInquiry.create({ data: { pertanyaan: question } });
  res.json({
    found: false,
    answer: 'Maaf, informasi tersebut belum tersedia di Basis Pengetahuan AI. Pertanyaanmu telah diteruskan ke Admin Humas untuk ditindaklanjuti.'
  });
});

// ================= PENDAFTARAN, UPLOAD & E-TICKET (FR-05, FR-06, FR-07) =================
app.post('/api/pendaftaran', auth(['mahasiswa']), upload.single('bukti_pembayaran'), async (req, res) => {
  const { id_event } = req.body;
  const event = await prisma.event.findUnique({ where: { id_event: Number(id_event) } });
  const isGratis = event.biaya === 0;
  const kode = `ORMAWA-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  const daftar = await prisma.pendaftaran.create({
    data: {
      id_mahasiswa: req.user.id,
      id_event: Number(id_event),
      bukti_pembayaran: req.file ? `/uploads/${req.file.filename}` : null,
      status_pembayaran: isGratis ? 'Gratis' : 'Menunggu Verifikasi',
      status_pendaftaran: isGratis ? 'Terverifikasi' : 'Menunggu Verifikasi',
      kode_eticket: kode
    }
  });
  res.json(daftar);
});

app.get('/api/tiket-saya', auth(['mahasiswa']), async (req, res) => {
  const tiket = await prisma.pendaftaran.findMany({
    where: { id_mahasiswa: req.user.id },
    include: { event: { include: { ormawa: true } }, mahasiswa: true },
    orderBy: { tanggal_daftar: 'desc' }
  });
  res.json(tiket);
});

// ================= DASHBOARD ADMIN & VERIFIKASI (FR-08 s.d. FR-11) =================
app.get('/api/admin/dashboard', auth(['admin_ormawa', 'superadmin']), async (req, res) => {
  const filterOrmawa = req.user.role === 'admin_ormawa' ? { id_ormawa: req.user.id } : {};
  const pendaftar = await prisma.pendaftaran.findMany({
    where: { event: filterOrmawa },
    include: { mahasiswa: true, event: { include: { ormawa: true } } }
  });
  const faqs = await prisma.faqKnowledgeBase.findMany({ where: filterOrmawa, include: { ormawa: true } });
  const unanswered = await prisma.unansweredInquiry.findMany({ where: { status: 'OPEN' } });
  const pendingOrmawa = req.user.role === 'superadmin'
    ? await prisma.ormawa.findMany({ where: { status_approval: 'PENDING' } })
    : [];

  res.json({ pendaftar, faqs, unanswered, pendingOrmawa });
});

app.patch('/api/admin/verifikasi/:id', auth(['admin_ormawa']), async (req, res) => {
  const updated = await prisma.pendaftaran.update({
    where: { id_pendaftaran: Number(req.params.id) },
    data: { status_pembayaran: 'Lunas', status_pendaftaran: 'Terverifikasi' }
  });
  res.json(updated);
});

app.post('/api/admin/faq', auth(['admin_ormawa', 'superadmin']), async (req, res) => {
  const { pertanyaan, jawaban, kategori, inquiryId } = req.body;
  const faq = await prisma.faqKnowledgeBase.create({
    data: {
      id_ormawa: req.user.role === 'admin_ormawa' ? req.user.id : null,
      pertanyaan,
      jawaban,
      kategori: kategori || 'Umum'
    }
  });
  if (inquiryId) {
    await prisma.unansweredInquiry.update({ where: { id: Number(inquiryId) }, data: { status: 'RESOLVED' } });
  }
  res.json(faq);
});

app.listen(4000, () => console.log('Backend Portal Ormawa berjalan di port 4000'));