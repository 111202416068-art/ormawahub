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
