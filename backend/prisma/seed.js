const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const pass = await bcrypt.hash('demo123', 10);

  const hmti = await prisma.ormawa.upsert({
    where: { email_admin: 'panitia.hmti@example.ac.id' },
    update: {},
    create: {
      nama_ormawa: 'HMTI',
      kategori: 'Himpunan',
      email_admin: 'panitia.hmti@example.ac.id',
      password_hash: pass,
      status_approval: 'APPROVED'
    }
  });

  await prisma.mahasiswa.upsert({
    where: { nim: 'A11.2024.15801' },
    update: {},
    create: {
      nim: 'A11.2024.15801',
      nama_mahasiswa: 'Lail',
      email: 'lail@mhs.example.ac.id',
      no_telepon: '081234567890',
      program_studi: 'Teknik Informatika',
      angkatan: '2024',
      password_hash: pass
    }
  });

  const countEvent = await prisma.event.count();
  if (countEvent === 0) {
    await prisma.event.create({
      data: {
        id_ormawa: hmti.id_ormawa,
        nama_event: 'Workshop UI/UX: dari Riset ke Prototipe',
        deskripsi: 'Pelatihan intensif perancangan antarmuka modern bersama praktisi industri.',
        tanggal_event: '24 Oktober 2026',
        waktu_lokasi: '09.00 WIB - Aula Gedung H',
        kuota: 60,
        biaya: 35000,
        poin_skp: 15,
        ketentuan_sertifikat: 'E-Sertifikat Ber-SKP untuk peserta dengan kehadiran penuh.'
      }
    });

    await prisma.faqKnowledgeBase.createMany({
      data: [
        { id_ormawa: hmti.id_ormawa, pertanyaan: 'Apakah kegiatan mendapatkan sertifikat dan poin SKP?', jawaban: 'Ya, setiap peserta yang hadir penuh mendapatkan E-Sertifikat resmi dan 15 poin SKP.', kategori: 'Sertifikat' },
        { id_ormawa: hmti.id_ormawa, pertanyaan: 'Bagaimana cara mendaftar kegiatan?', jawaban: 'Pilih acara di katalog, klik Daftar Sekarang, lengkapi data diri, dan unggah bukti pembayaran bila berbayar.', kategori: 'Persyaratan' }
      ]
    });
  }
  console.log('Seed data awal berhasil dimasukkan.');
}

main().finally(() => prisma.$disconnect());