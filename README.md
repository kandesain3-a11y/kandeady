# WIN CCTV Catalog - Panduan Penggunaan

Website ini adalah katalog modern untuk toko WIN CCTV yang terintegrasi dengan WhatsApp dan Google Sheets.

## Fitur Utama
- **Landing Page**: Pilihan akses Cepat (Buka Toko) atau Panel Admin.
- **Katalog Produk**: Pencarian live, filter kategori, dan detail produk.
- **Layanan**: Form pengajuan servis/instalasi yang langsung terhubung ke WhatsApp Admin.
- **Admin Panel**: Kelola produk, lihat daftar layanan, dan cetak Surat Jalan PDF.
- **Responsive**: Tampilan optimal di PC (Windows Style) maupun Smartphone (App Style).

## Cara Menghubungkan ke Google Sheets
1. Buka file `google-apps-script.gs` di folder root project ini.
2. Ikuti petunjuk di bagian atas file tersebut untuk setup di Google Apps Script.
3. Setelah mendapatkan **URL Web App**, Anda dapat menggunakannya di aplikasi React ini (pada file `src/services/googleSheets.ts` - perlu dibuat).

## Login Admin
- **Username**: Admin
- **Password**: Win2026

## Detail Teknis
- **Frontend**: React 19, Vite, Tailwind CSS 4.
- **Icons**: Lucide React.
- **Animations**: Motion (Framer Motion).
- **PDF**: jsPDF.

---
Dibuat dengan ❤️ untuk WIN CCTV.
