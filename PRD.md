# PRD — Portfolio Website (React + Tailwind + GSAP) dengan CMS

## 1. Ringkasan

Website portfolio pribadi Rahadyan Rizqy yang di-remake dari versi HTML/CSS/JS statis menjadi aplikasi **React 19 + Vite + Tailwind CSS v4 + GSAP (ScrollTrigger)**. Seluruh konten tetap bersumber dari satu file JSON (`data/content.json`) dan dikelola lewat **CMS bawaan** (server Node.js tanpa framework, tanpa dependency runtime selain Node).

Berbeda dengan versi lama yang menghasilkan `index.html` statis saat build, versi ini adalah **satu server yang bisa langsung di-deploy**: server menyajikan bundle hasil build, aset gambar, situs publik, admin CMS, login, dan API sekaligus. Perubahan dari CMS langsung tampil di situs tanpa rebuild.

## 2. Tujuan

| Masalah versi lama | Solusi versi baru |
| --- | --- |
| Animasi CSS manual dan terbatas | GSAP timeline + ScrollTrigger untuk entrance, parallax, stagger, counter, filter |
| Markup berulang di `render.js` string template | Komponen React reusable (`Nav`, `Hero`, `About`, `Skills`, `Projects`, `Contact`, `Footer`) |
| Setiap simpan harus regenerate `index.html` | Konten dibaca live dari `/content.json`; simpan CMS langsung berlaku |
| Styling CSS 1900 baris | Tailwind CSS utility + token tema via CSS variables (`@theme inline`) |
| Deploy = upload file statis terpisah | Deploy = satu proses Node (`npm run build && npm start`) |

## 3. Stack Teknologi

- **Frontend:** React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), GSAP 3 (`ScrollTrigger`), Font Awesome 6 (CDN), Google Fonts (JetBrains Mono, Roboto Mono).
- **CMS/Server:** Node.js ≥ 18, `http` bawaan Node (tanpa Express), sesi cookie `HttpOnly` + `SameSite=Strict`, rate limit login, backup JSON, upload gambar.
- **Data:** `data/content.json` (UTF-8), backup di `data/backups/` (maks. 20).
- **Deploy:** Node.js server (PM2/systemd/Docker/panel) di belakang reverse proxy; tidak butuh database.

## 4. Struktur Project

```text
mywebsite/
├── index.html              # Shell Vite (meta diisi runtime dari content.json)
├── package.json            # Script: dev, build, start, cms
├── vite.config.js          # React + Tailwind plugin, proxy dev ke CMS
├── src/
│   ├── main.jsx            # Entry React
│   ├── App.jsx             # Load content, theme, meta, scroll state, toast
│   ├── anim.js             # Registrasi ScrollTrigger + hook reveal
│   ├── lib.jsx             # Helper: visible(), safeUrl, richText, dll.
│   ├── index.css           # Tailwind + token tema + komponen + keyframes
│   └── components/
│       ├── Nav.jsx
│       ├── Hero.jsx        # GSAP entrance timeline + typewriter
│       ├── About.jsx       # SectionHeader, StatCard (counter GSAP)
│       ├── Skills.jsx      # Filter + search + stagger grid
│       ├── Projects.jsx    # Filter + stagger cards
│       └── Contact.jsx     # Copy email, toast, Footer
├── cms/
│   ├── server.js           # Server situs + CMS + API (CommonJS)
│   ├── validate.js         # Validasi konten sebelum simpan
│   ├── package.json        # {"type":"commonjs"}
│   └── admin/              # Admin panel (HTML/CSS/JS, tetap dipakai)
├── assets/                 # Gambar & ikon (root, icons/, projects/)
├── data/content.json       # Sumber konten
├── dist/                   # Hasil `npm run build` (dibuat, tidak diedit manual)
├── .env                    # Konfigurasi rahasia (tidak di-commit)
└── .env.example
```

## 5. Kebutuhan Fungsional — Situs Publik

- **FR-S1** Situs memuat konten dari `GET /content.json` (no-store). Saat preview CMS, konten dibaca dari `window.__CMS_PREVIEW__` sehingga tidak menyentuh data tersimpan.
- **FR-S2** Section: Navigation, Hero, About, Skills, Projects, Contact, Footer — seluruhnya dikendalikan `content.json`.
- **FR-S3** Theme toggle dark/light tersimpan di `localStorage` (`portfolio-theme`); atribut `data-theme` di `<html>`.
- **FR-S4** Meta dinamis: title, description, author, canonical, Open Graph, Twitter card, favicon, theme-color, lang — dihitung dari `site.*` dan origin deployment (atau `site.url` bila diisi).
- **FR-S5** Title marquee (bila `site.titleMarquee` diisi) dan typewriter `hero.typedPhrases`; keduanya diam saat reduced motion.
- **FR-S6** Navigasi mobile (hamburger), tutup dengan Escape/klik link, active link mengikuti section yang terlihat, navbar berubah saat scroll.
- **FR-S7** Scroll progress bar, tombol back-to-top setelah 600px, smooth scroll.
- **FR-S8** Skills: filter kategori + pencarian live (nama + keywords), hitungan "Showing X of Y", empty state dengan tombol reset.
- **FR-S9** Projects: filter kategori, kartu dengan badge, screenshot/placeholder, deskripsi mendukung `` `code` `` dan `[label](url)`, tech tags, link eksternal aman.
- **FR-S10** Contact: kartu email dengan tombol copy (clipboard API + fallback `execCommand`) dan toast; link kontak; CTA.
- **FR-S11** URL tidak aman (`javascript:` dll.) dinormalisasi menjadi `#`; semua teks di-escape oleh React.
- **FR-S12** Item dengan `"hidden": true` (arsip) tidak dirender dan tidak dihitung di filter, namun tetap tersimpan di JSON.

## 6. Kebutuhan Fungsional — Animasi (GSAP)

- **FR-A1** Hero: timeline entrance (eyebrow → judul → typed → deskripsi → tombol/sosial → visual → scroll cue), floating avatar (yoyo), parallax visual saat scroll (`scrub`).
- **FR-A2** Section header dan elemen `[data-reveal]` muncul dengan fade + translate + stagger saat masuk viewport (`ScrollTrigger.batch`, `once: true`).
- **FR-A3** Statistik About menghitung naik dari 0 ke nilai target (`gsap.to` + ScrollTrigger).
- **FR-A4** Grid skill icon dan kartu project muncul stagger; saat filter/pencarian berubah, item yang tampil dianimasikan ulang.
- **FR-A5** Animasi CSS dekoratif: gradient pan pada judul & progress bar, gradient drift pada CTA, border flow pada kartu project hover, glow ikon skill, shine tombol primary, pop chip aktif, bounce back-to-top, orbit avatar.
- **FR-A6** Semua animasi menghormati `prefers-reduced-motion: reduce` (GSAP memeriksa `matchMedia`, CSS mematikan durasi).
- **FR-A7** Animasi tidak boleh memblokir konten: fallback `autoAlpha: 1` saat reduced motion.

## 7. Kebutuhan Fungsional — CMS & Server

- **FR-C1** Admin di `/admin/` (redirect `/login?next=…` bila auth aktif); login `/login`.
- **FR-C2** Endpoint API: `GET /api/me`, `POST /api/login`, `POST /api/logout`, `GET/PUT /api/content`, `POST /api/preview`, `GET /api/assets`, `POST /api/upload`, `GET /api/backups`, `POST /api/restore`.
- **FR-C3** `PUT /api/content` memvalidasi (`validate.js`), membuat backup, lalu menulis `data/content.json` secara atomik. Tidak ada regenerate HTML; situs membaca konten terbaru.
- **FR-C4** `POST /api/preview` menyuntikkan konten ke shell `dist/index.html` (`<base href="/">` + `window.__CMS_PREVIEW__`) untuk iframe `srcdoc` admin.
- **FR-C5** Preview live di admin memakai renderer React yang sama dengan situs (WYSIWYG), debounce ±350 ms.
- **FR-C6** Item daftar mendukung tambah, hapus permanen, duplikat, urutkan, dan **arsip** (`hidden: true`) dengan badge "Archived", tombol Hide/Show archived, dan ringkasan aktif/arsip.
- **FR-C7** Validasi melewati item arsip; item aktif wajib punya title/name, kategori valid, link project punya URL.
- **FR-C8** Login dibatasi 5 percobaan / IP / 15 menit, sesi 8 jam, cookie `HttpOnly; SameSite=Strict`; penulisan lintas-origin ditolak (`X-CMS-Request: 1` + cek Origin).
- **FR-C9** Upload gambar (png/jpg/jpeg/svg/webp/gif/ico, maks 10 MB) ke `assets/`, `assets/icons/`, `assets/projects/`, nama disanitasi dan unik.
- **FR-C10** `ADMIN_CMS=false` menonaktifkan `/admin`, `/login`, `/api/*` (404), sementara situs dan `/content.json` tetap tersedia.
- **FR-C11** Static server hanya menyajikan `dist/*` dan `assets/*`; `data/`, `cms/`, `.env`, `src/`, `node_modules/` tidak pernah tersaji publik.
- **FR-C12** SPA fallback: path tanpa ekstensi diarahkan ke `dist/index.html`.

## 8. Kebutuhan Non-Fungsional

- **NFR-1** Zero dependency server CMS (hanya Node bawaan); dependency frontend dikelola `package.json`.
- **NFR-2** Node.js ≥ 18 (dites di Node 26), build deterministik via Vite.
- **NFR-3** Responsif: mobile-first breakpoints (nav hamburger < 861px, grid project auto-fill 320px, grid contact 3 kolom → 1 kolom).
- **NFR-4** Aksesibilitas: skip link, aria-label, `aria-live`, `aria-pressed`, `aria-expanded`, fokus terlihat, reduced motion.
- **NFR-5** Keamanan: escaping React, sanitasi URL, cookie HttpOnly, timing-safe compare kredensial, path traversal ditolak, batas ukuran body.
- **NFR-6** Performa: bundle JS ±364 KB (gzip ±121 KB), CSS ±44 KB (gzip ±9.6 KB), gambar lazy-load, animasi transform/opacity.

## 9. Konfigurasi Environment (`.env`)

| Variabel | Default | Deskripsi |
| --- | --- | --- |
| `CMS_HOST` / `HOST` | `0.0.0.0` | Alamat bind server. Pakai `127.0.0.1` bila di belakang reverse proxy lokal. |
| `CMS_PORT` / `PORT` | `3000` | Port server. |
| `ADMIN_USER` | *(kosong)* | Username admin. |
| `ADMIN_PASS` | *(kosong)* | Password admin (alias lama `CMS_PASSWORD`). |
| `ADMIN_CMS` | `true` | `false` menonaktifkan admin & API. |
| `SITE_URL` | *(kosong)* | Override URL absolut untuk canonical/OG (opsional). |

Tanpa `ADMIN_USER`/`ADMIN_PASS`, CMS berjalan terbuka (mode lokal) dan mencetak peringatan bila bind ke host non-lokal.

## 10. Alur Deployment Server

```powershell
npm install
npm run build          # menghasilkan dist/
npm start              # node cms/server.js (baca .env)
```

1. Salin project (termasuk `data/content.json`, `assets/`, `.env`) ke server.
2. Jalankan `npm ci && npm run build`.
3. Jalankan `npm start` dengan process manager (PM2/systemd/Docker); expose port `CMS_PORT`.
4. (Opsional) Reverse proxy Nginx/Caddy + HTTPS; aktifkan `ADMIN_USER`/`ADMIN_PASS`.
5. Backup rutin `data/` (atau andalkan snapshot otomatis `data/backups/`).

Tidak diperlukan rebuild setelah mengubah konten lewat CMS — perubahan langsung tersaji.

## 11. Kriteria Penerimaan

- [ ] `npm run build` sukses dan `dist/index.html` + `dist/bundle/*` terbentuk.
- [ ] `npm start` menyajikan situs di `/`, konten di `/content.json`, aset di `/assets/*`, admin di `/admin/`.
- [ ] Login/logout, rate limit, dan proteksi rute admin bekerja.
- [ ] Simpan konten di CMS langsung terlihat di situs (reload) tanpa rebuild.
- [ ] Preview admin menampilkan konten yang sedang diedit (termasuk item arsip tersembunyi).
- [ ] Animasi GSAP berjalan (hero timeline, reveal, counter, stagger filter) dan mati saat reduced motion.
- [ ] Theme toggle, filter skill/project, pencarian, copy email, toast, back-to-top bekerja.
- [ ] Item arsip tidak tampil di situs dan tidak memblokir validasi.
- [ ] `data/`, `cms/`, `.env` tidak dapat diakses lewat HTTP.
