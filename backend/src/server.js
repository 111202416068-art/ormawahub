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

// Setup folder upload bukti transfer & poster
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

// ================= AUTH & PROFIL MAHASISWA =================
app.post('/api/auth/mahasiswa/register', async (req, res) => {
  try {
    const { nim, nama, password, prodi, angkatan, no_telepon, email } = req.body;
    const cleanNim = String(nim || '').trim().toUpperCase();
    if (!cleanNim || !nama?.trim() || !password || password.length < 6) {
      return res.status(400).json({ error: 'Lengkapi nama, NIM, dan sandi minimal 6 karakter' });
    }
    const exist = await prisma.mahasiswa.findUnique({ where: { nim: cleanNim } });
    if (exist) return res.status(409).json({ error: 'NIM sudah terdaftar. Silakan masuk.' });

    const autoEmail = (email || `${cleanNim.replace(/\./g, '').toLowerCase()}@mhs.example.ac.id`).trim().toLowerCase();
    const emailExist = await prisma.mahasiswa.findUnique({ where: { email: autoEmail } });
    if (emailExist) return res.status(409).json({ error: 'Email sudah digunakan akun lain.' });

    const password_hash = await bcrypt.hash(password, 10);
    const mhs = await prisma.mahasiswa.create({
      data: {
        nim: cleanNim,
        nama_mahasiswa: nama.trim(),
        email: autoEmail,
        no_telepon: no_telepon || '-',
        program_studi: prodi || 'Teknik Informatika',
        angkatan: angkatan || '2024',
        password_hash
      }
    });

    const token = jwt.sign({ id: mhs.id_mahasiswa, role: 'mahasiswa', nim: mhs.nim }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: mhs.id_mahasiswa,
        role: 'mhs',
        nama: mhs.nama_mahasiswa,
        nim: mhs.nim,
        email: mhs.email,
        prodi: mhs.program_studi,
        angkatan: mhs.angkatan,
        wa: mhs.no_telepon
      }
    });
  } catch (e) {
    res.status(500).json({ error: 'Gagal mendaftarkan mahasiswa: ' + e.message });
  }
});

app.post('/api/auth/mahasiswa/login', async (req, res) => {
  const { nim, password } = req.body;
  const cleanNim = String(nim || '').trim().toUpperCase();
  const mhs = await prisma.mahasiswa.findUnique({ where: { nim: cleanNim } });
  if (!mhs || !(await bcrypt.compare(password, mhs.password_hash))) {
    return res.status(401).json({ error: 'NIM atau kata sandi salah' });
  }
  const token = jwt.sign({ id: mhs.id_mahasiswa, role: 'mahasiswa', nim: mhs.nim }, JWT_SECRET, { expiresIn: '7d' });
  res.json({
    token,
    user: {
      id: mhs.id_mahasiswa,
      role: 'mhs',
      nama: mhs.nama_mahasiswa,
      nim: mhs.nim,
      email: mhs.email,
      prodi: mhs.program_studi,
      angkatan: mhs.angkatan,
      wa: mhs.no_telepon
    }
  });
});

app.patch('/api/mahasiswa/profile', auth(['mahasiswa']), async (req, res) => {
  try {
    const { nama, prodi, angkatan, wa, password } = req.body;
    const data = {};
    if (nama?.trim()) data.nama_mahasiswa = nama.trim();
    if (prodi?.trim()) data.program_studi = prodi.trim();
    if (angkatan?.trim()) data.angkatan = angkatan.trim();
    if (wa?.trim()) data.no_telepon = wa.trim();
    if (password) {
      if (password.length < 6) return res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter' });
      data.password_hash = await bcrypt.hash(password, 10);
    }
    const mhs = await prisma.mahasiswa.update({
      where: { id_mahasiswa: req.user.id },
      data
    });
    res.json({
      user: {
        id: mhs.id_mahasiswa,
        role: 'mhs',
        nama: mhs.nama_mahasiswa,
        nim: mhs.nim,
        email: mhs.email,
        prodi: mhs.program_studi,
        angkatan: mhs.angkatan,
        wa: mhs.no_telepon
      }
    });
  } catch (e) {
    res.status(500).json({ error: 'Gagal memperbarui profil: ' + e.message });
  }
});

// ================= AUTH & PENGAJUAN ADMIN ORMAWA =================
app.post('/api/auth/admin/register-ormawa', async (req, res) => {
  try {
    const { nama_ormawa, kategori, email_admin, password } = req.body;
    const cleanOrg = String(nama_ormawa || '').trim().replace(/\s+/g, ' ');
    const cleanEmail = String(email_admin || '').trim().toLowerCase();
    if (cleanOrg.length < 3 || !cleanEmail || !password || password.length < 6) {
      return res.status(400).json({ error: 'Lengkapi data Ormawa, email valid, dan sandi minimal 6 karakter' });
    }
    const existOrg = await prisma.ormawa.findFirst({
      where: { OR: [{ nama_ormawa: { equals: cleanOrg, mode: 'insensitive' } }, { email_admin: cleanEmail }] }
    });
    if (existOrg) return res.status(409).json({ error: 'Nama Ormawa atau email sudah terdaftar/diajukan.' });

    const password_hash = await bcrypt.hash(password, 10);
    await prisma.ormawa.create({
      data: {
        nama_ormawa: cleanOrg,
        kategori: kategori || 'UKM Lainnya',
        email_admin: cleanEmail,
        password_hash,
        status_approval: 'PENDING'
      }
    });
    res.json({ message: 'Pengajuan terkirim ke database. Tunggu persetujuan Superadmin.' });
  } catch (e) {
    res.status(500).json({ error: 'Gagal mengajukan Ormawa: ' + e.message });
  }
});

app.post('/api/auth/admin/login', async (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (cleanEmail === 'superadmin@example.ac.id' && password === 'super123') {
    const token = jwt.sign({ role: 'superadmin', email: cleanEmail }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({
      token,
      user: { role: 'admin', super: true, org: 'Semua', nama: 'Superadmin Kampus', email: cleanEmail }
    });
  }
  const ormawa = await prisma.ormawa.findUnique({ where: { email_admin: cleanEmail } });
  if (!ormawa || !(await bcrypt.compare(password, ormawa.password_hash))) {
    return res.status(401).json({ error: 'Email atau kata sandi admin salah' });
  }
  if (ormawa.status_approval !== 'APPROVED') {
    return res.status(403).json({ error: 'Akun Ormawa masih menunggu persetujuan Superadmin' });
  }
  const token = jwt.sign({ id: ormawa.id_ormawa, role: 'admin_ormawa', nama_ormawa: ormawa.nama_ormawa }, JWT_SECRET, { expiresIn: '7d' });
  res.json({
    token,
    user: { id: ormawa.id_ormawa, role: 'admin', super: false, org: ormawa.nama_ormawa, nama: 'Panitia ' + ormawa.nama_ormawa, email: cleanEmail }
  });
});

// ================= KATALOG & KELOLA EVENT + POSTER =================
app.get('/api/ormawa', async (_, res) => {
  const list = await prisma.ormawa.findMany({
    where: { status_approval: 'APPROVED' },
    select: { id_ormawa: true, nama_ormawa: true, kategori: true },
    orderBy: { id_ormawa: 'desc' }
  });
  res.json(list);
});

app.get('/api/events', async (_, res) => {
  const events = await prisma.event.findMany({
    include: { ormawa: true, _count: { select: { pendaftaran: true } } },
    orderBy: { id_event: 'desc' }
  });
  res.json(events);
});

app.post('/api/events', auth(['admin_ormawa', 'superadmin']), upload.single('poster'), async (req, res) => {
  const { nama_event, deskripsi, tanggal_event, waktu_lokasi, kuota, biaya, poin_skp, ketentuan_sertifikat, id_ormawa } = req.body;
  const targetOrmawa = req.user.role === 'admin_ormawa' ? req.user.id : Number(id_ormawa);
  const event = await prisma.event.create({
    data: {
      id_ormawa: targetOrmawa,
      nama_event,
      deskripsi: deskripsi || '',
      poster: req.file ? `/uploads/${req.file.filename}` : null,
      tanggal_event,
      waktu_lokasi,
      kuota: Number(kuota),
      biaya: Number(biaya || 0),
      poin_skp: Number(poin_skp || 2),
      ketentuan_sertifikat: ketentuan_sertifikat || 'E-Sertifikat dan poin SKP untuk peserta hadir.'
    },
    include: { ormawa: true, _count: { select: { pendaftaran: true } } }
  });
  res.json(event);
});

app.put('/api/events/:id', auth(['admin_ormawa', 'superadmin']), upload.single('poster'), async (req, res) => {
  const { nama_event, deskripsi, tanggal_event, waktu_lokasi, kuota, biaya, poin_skp, id_ormawa, hapus_poster } = req.body;
  const data = {
    nama_event,
    deskripsi,
    tanggal_event,
    waktu_lokasi,
    kuota: Number(kuota),
    biaya: Number(biaya || 0),
    poin_skp: Number(poin_skp || 2)
  };
  if (req.file) data.poster = `/uploads/${req.file.filename}`;
  else if (hapus_poster === 'true') data.poster = null;
  if (req.user.role === 'superadmin' && id_ormawa) data.id_ormawa = Number(id_ormawa);

  const event = await prisma.event.update({
    where: { id_event: Number(req.params.id) },
    data,
    include: { ormawa: true, _count: { select: { pendaftaran: true } } }
  });
  res.json(event);
});

app.delete('/api/events/:id', auth(['admin_ormawa', 'superadmin']), async (req, res) => {
  const id = Number(req.params.id);
  await prisma.pendaftaran.deleteMany({ where: { id_event: id } });
  await prisma.event.delete({ where: { id_event: id } });
  res.json({ ok: true });
});

// ================= AI CHATBOT FAQ 24/7 =================
app.get('/api/faqs', async (_, res) => {
  const faqs = await prisma.faqKnowledgeBase.findMany({ include: { ormawa: true }, orderBy: { id_faq: 'asc' } });
  res.json(faqs);
});

app.post('/api/chatbot/ask', async (req, res) => {
  const { question } = req.body;
  const faqs = await prisma.faqKnowledgeBase.findMany({ include: { ormawa: true } });
  const qLower = String(question || '').toLowerCase();

  let bestMatch = null;
  let highestScore = 0;
  for (const faq of faqs) {
    const words = `${faq.pertanyaan} ${faq.kategori}`.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 2);
    const score = words.filter(w => qLower.includes(w)).length;
    if (score > highestScore) {
      highestScore = score;
      bestMatch = faq;
    }
  }

  if (bestMatch && highestScore >= 1) {
    return res.json({ found: true, answer: bestMatch.jawaban, source: bestMatch.ormawa?.nama_ormawa || 'Umum' });
  }

  res.json({ found: false });
});

app.post('/api/chatbot/forward', async (req, res) => {
  const { pertanyaan } = req.body;
  const created = await prisma.unansweredInquiry.create({ data: { pertanyaan } });
  res.json(created);
});

// ================= PENDAFTARAN, UPLOAD & E-TICKET =================
app.post('/api/pendaftaran', auth(['mahasiswa']), upload.single('bukti_pembayaran'), async (req, res) => {
  try {
    const { id_event, nama, prodi, angkatan, wa } = req.body;
    const event = await prisma.event.findUnique({
      where: { id_event: Number(id_event) },
      include: { _count: { select: { pendaftaran: true } } }
    });
    if (!event) return res.status(404).json({ error: 'Kegiatan tidak ditemukan' });
    if (event._count.pendaftaran >= event.kuota) return res.status(400).json({ error: 'Kuota sudah habis.' });

    const sudahDaftar = await prisma.pendaftaran.findFirst({
      where: { id_mahasiswa: req.user.id, id_event: Number(id_event) }
    });
    if (sudahDaftar) return res.status(409).json({ error: 'NIM ini sudah terdaftar di kegiatan ini. Cek halaman Tiket.' });

    if (nama || prodi || angkatan || wa) {
      await prisma.mahasiswa.update({
        where: { id_mahasiswa: req.user.id },
        data: {
          ...(nama ? { nama_mahasiswa: nama } : {}),
          ...(prodi ? { program_studi: prodi } : {}),
          ...(angkatan ? { angkatan } : {}),
          ...(wa ? { no_telepon: wa } : {})
        }
      });
    }

    const isGratis = event.biaya === 0;
    const kode = `ORMAWA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const daftar = await prisma.pendaftaran.create({
      data: {
        id_mahasiswa: req.user.id,
        id_event: Number(id_event),
        bukti_pembayaran: req.file ? `/uploads/${req.file.filename}` : null,
        status_pembayaran: isGratis ? 'Gratis' : 'Menunggu pembayaran',
        status_pendaftaran: isGratis ? 'Terverifikasi' : 'Menunggu pembayaran',
        kode_eticket: kode
      },
      include: { event: { include: { ormawa: true } }, mahasiswa: true }
    });
    res.json(daftar);
  } catch (e) {
    res.status(500).json({ error: 'Gagal mendaftar: ' + e.message });
  }
});

app.post('/api/pendaftaran/:kode/bukti', auth(['mahasiswa']), upload.single('bukti_pembayaran'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'File bukti wajib diunggah' });
  const updated = await prisma.pendaftaran.update({
    where: { kode_eticket: req.params.kode },
    data: {
      bukti_pembayaran: `/uploads/${req.file.filename}`,
      status_pembayaran: 'Menunggu verifikasi',
      status_pendaftaran: 'Menunggu verifikasi'
    },
    include: { event: { include: { ormawa: true } }, mahasiswa: true }
  });
  res.json(updated);
});

app.get('/api/tiket-saya', auth(['mahasiswa']), async (req, res) => {
  const tiket = await prisma.pendaftaran.findMany({
    where: { id_mahasiswa: req.user.id },
    include: { event: { include: { ormawa: true } }, mahasiswa: true },
    orderBy: { tanggal_daftar: 'desc' }
  });
  res.json(tiket);
});

// ================= DASHBOARD ADMIN & SUPERADMIN =================
app.get('/api/admin/dashboard', auth(['admin_ormawa', 'superadmin']), async (req, res) => {
  const filterOrmawa = req.user.role === 'admin_ormawa' ? { id_ormawa: req.user.id } : {};
  const pendaftar = await prisma.pendaftaran.findMany({
    where: { event: filterOrmawa },
    include: { mahasiswa: true, event: { include: { ormawa: true } } },
    orderBy: { tanggal_daftar: 'desc' }
  });
  const faqs = await prisma.faqKnowledgeBase.findMany({
    where: req.user.role === 'admin_ormawa' ? { OR: [{ id_ormawa: req.user.id }, { id_ormawa: null }] } : {},
    include: { ormawa: true },
    orderBy: { id_faq: 'asc' }
  });
  const unanswered = await prisma.unansweredInquiry.findMany({ where: { status: 'OPEN' }, orderBy: { createdAt: 'desc' } });
  const allOrmawa = req.user.role === 'superadmin' ? await prisma.ormawa.findMany({ orderBy: { id_ormawa: 'asc' } }) : [];
  const allMahasiswa = req.user.role === 'superadmin' ? await prisma.mahasiswa.findMany({ orderBy: { id_mahasiswa: 'asc' } }) : [];

  res.json({ pendaftar, faqs, unanswered, allOrmawa, allMahasiswa });
});

app.patch('/api/admin/verifikasi/:id', auth(['admin_ormawa', 'superadmin']), async (req, res) => {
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
    },
    include: { ormawa: true }
  });
  if (inquiryId) {
    await prisma.unansweredInquiry.update({ where: { id: Number(inquiryId) }, data: { status: 'RESOLVED' } });
  }
  res.json(faq);
});

app.put('/api/admin/faq/:id', auth(['admin_ormawa', 'superadmin']), async (req, res) => {
  const { pertanyaan, jawaban, kategori } = req.body;
  const faq = await prisma.faqKnowledgeBase.update({
    where: { id_faq: Number(req.params.id) },
    data: { pertanyaan, jawaban, kategori: kategori || 'Umum' },
    include: { ormawa: true }
  });
  res.json(faq);
});

app.delete('/api/admin/faq/:id', auth(['admin_ormawa', 'superadmin']), async (req, res) => {
  await prisma.faqKnowledgeBase.delete({ where: { id_faq: Number(req.params.id) } });
  res.json({ ok: true });
});

// ================= SUPERADMIN KELOLA AKUN DB =================
app.patch('/api/superadmin/ormawa/:id', auth(['superadmin']), async (req, res) => {
  const { nama_ormawa, kategori, email_admin, status_approval, password } = req.body;
  const data = {};
  if (nama_ormawa) data.nama_ormawa = nama_ormawa.trim();
  if (kategori) data.kategori = kategori;
  if (email_admin) data.email_admin = email_admin.trim().toLowerCase();
  if (status_approval) data.status_approval = status_approval;
  if (password && password.length >= 4) data.password_hash = await bcrypt.hash(password, 10);

  const updated = await prisma.ormawa.update({
    where: { id_ormawa: Number(req.params.id) },
    data
  });
  res.json(updated);
});

app.delete('/api/superadmin/ormawa/:id', auth(['superadmin']), async (req, res) => {
  const id = Number(req.params.id);
  await prisma.faqKnowledgeBase.deleteMany({ where: { id_ormawa: id } });
  const evs = await prisma.event.findMany({ where: { id_ormawa: id } });
  for (const e of evs) await prisma.pendaftaran.deleteMany({ where: { id_event: e.id_event } });
  await prisma.event.deleteMany({ where: { id_ormawa: id } });
  await prisma.ormawa.delete({ where: { id_ormawa: id } });
  res.json({ ok: true });
});

app.patch('/api/superadmin/mahasiswa/:id', auth(['superadmin']), async (req, res) => {
  const { nim, nama_mahasiswa, email, program_studi, angkatan, password } = req.body;
  const data = {};
  if (nim) data.nim = nim.trim().toUpperCase();
  if (nama_mahasiswa) data.nama_mahasiswa = nama_mahasiswa.trim();
  if (email) data.email = email.trim().toLowerCase();
  if (program_studi) data.program_studi = program_studi;
  if (angkatan) data.angkatan = angkatan;
  if (password && password.length >= 4) data.password_hash = await bcrypt.hash(password, 10);

  const updated = await prisma.mahasiswa.update({
    where: { id_mahasiswa: Number(req.params.id) },
    data
  });
  res.json(updated);
});

app.delete('/api/superadmin/mahasiswa/:id', auth(['superadmin']), async (req, res) => {
  const id = Number(req.params.id);
  await prisma.pendaftaran.deleteMany({ where: { id_mahasiswa: id } });
  await prisma.mahasiswa.delete({ where: { id_mahasiswa: id } });
  res.json({ ok: true });
});

app.listen(4000, () => console.log('Backend Portal Ormawa berjalan di port 4000'));