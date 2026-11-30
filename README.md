# Backend Modular App

## Deskripsi Proyek

Backend Modular App merupakan aplikasi berbasis Python menggunakan Flask yang dibuat untuk menerapkan konsep arsitektur backend modular, pengelolaan database, REST API, validasi data, serta penanganan error.

Proyek ini juga dilengkapi dengan frontend sederhana yang terhubung ke backend menggunakan JavaScript Module dan Fetch API. Aplikasi digunakan untuk mengelola data produk dan kategori yang tersimpan di database MySQL.

## Teknologi yang Digunakan

**Backend:**
- Python
- Flask
- Flask-SQLAlchemy
- MySQL
- PyMySQL
- Marshmallow
- Flask-CORS
- Python Dotenv

**Frontend:**
- HTML5
- CSS3
- JavaScript ES Module
- Fetch API
- Live Server

**Pengujian:**
- Postman
- Browser Developer Tools
- MySQL Workbench

## Fitur Aplikasi

1. REST API untuk mengelola data produk.
2. Pengelolaan database menggunakan Flask-SQLAlchemy dan MySQL.
3. Relasi data produk dengan kategori.
4. Validasi data menggunakan Marshmallow.
5. Error Handler untuk menangani HTTP 400, 404, 405, dan 500.
6. Logging untuk mencatat kesalahan server.
7. CORS untuk mendukung komunikasi frontend dan backend.
8. Frontend untuk menampilkan dan mengelola data produk.
9. Fitur tambah dan hapus produk.
10. Fitur pencarian dan reset pencarian.
11. Pagination untuk membagi tampilan data produk.

## Struktur Folder

```text
backend-modular-app/
│
├── app/
│   ├── models/
│   │   ├── category_product_models.py
│   │   ├── product_model.py
│   │   └── __init__.py
│   │
│   ├── repositories/
│   │   └── __init__.py
│   │
│   ├── routes/
│   │   ├── advanced_routes.py
│   │   ├── product_db_routes.py
│   │   ├── product_routes.py
│   │   ├── validation_routes.py
│   │   └── __init__.py
│   │
│   ├── schemas/
│   │   ├── user_schema.py
│   │   └── __init__.py
│   │
│   ├── services/
│   │   └── __init__.py
│   │
│   ├── utils/
│   │   ├── error_handlers.py
│   │   ├── response_helper.py
│   │   └── __init__.py
│   │
│   ├── config.py
│   └── __init__.py
│
├── Frontend/
│   ├── assets/
│   │   ├── css/
│   │   │   └── style.css
│   │   │
│   │   └── js/
│   │       ├── api_service.js
│   │       └── main.js
│   │
│   └── index.html
│
├── logs/
│   └── app_error.log
│
├── .env
├── .gitignore
├── requirements.txt
├── run.py
└── README.md
```

## Instalasi dan Persiapan

### 1. Menyiapkan Virtual Environment

Aktifkan virtual environment menggunakan PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 2. Install Dependencies

```powershell
pip install -r requirements.txt
```

### 3. Konfigurasi Database

Pastikan MySQL Server sudah berjalan dan database `db_backend_stikom` sudah tersedia.

Konfigurasi koneksi database disimpan pada file `.env` dan disesuaikan dengan pengaturan pada `app/config.py`.

Jangan membagikan isi `.env` jika terdapat informasi rahasia seperti password database.

### 4. Menjalankan Backend

Jalankan perintah:

```powershell
python run.py
```

Jika berhasil, backend berjalan pada alamat:

```text
http://127.0.0.1:5000
```

### 5. Menjalankan Frontend

1. Buka folder `Frontend` menggunakan Visual Studio Code.
2. Buka file `index.html`.
3. Jalankan menggunakan ekstensi Live Server.
4. Frontend akan terbuka melalui browser.
5. Pastikan backend masih berjalan agar frontend dapat mengambil dan mengirim data.

## Daftar Endpoint API

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/v1/demo/products` | Menampilkan produk demo |
| GET | `/api/v1/products` | Menampilkan data produk |
| POST | `/api/v1/products` | Menambahkan produk |
| PUT | `/api/v1/products/<product_id>` | Memperbarui produk |
| DELETE | `/api/v1/products/<product_id>` | Menghapus produk |
| GET | `/api/v1/advanced/products` | Menampilkan produk dengan pagination dan pencarian |
| POST | `/api/v1/advanced/products/transaction-demo` | Menambahkan produk dan kategori melalui transaksi |
| POST | `/api/v1/auth-val/register` | Validasi data registrasi |
| GET | `/api/v1/auth-val/trigger-500-demo` | Demonstrasi error server 500 |

## Integrasi Frontend dan Backend

Frontend terhubung dengan backend menggunakan Fetch API melalui file `api_service.js`.

Beberapa fungsi yang digunakan:

- `fetchPaginatedProducts()` untuk mengambil data produk dengan pagination dan pencarian.
- `createProductTransaction()` untuk menambahkan produk beserta kategori.
- `deleteProductById()` untuk menghapus produk berdasarkan ID.

File `main.js` digunakan untuk mengatur interaksi pengguna, menampilkan data produk, menangani formulir, pencarian, reset, dan pagination.

## Validasi Data

Validasi registrasi menggunakan Marshmallow melalui `UserRegisterSchema`.

Ketentuan validasi meliputi:

- Username wajib diisi dengan panjang 4–30 karakter.
- Username hanya boleh berisi huruf, angka, dan underscore.
- Email harus memiliki format yang valid.
- Password minimal 8 karakter.
- Usia berada pada rentang 17–100 tahun.
- Role hanya menerima nilai `user` atau `admin`.
- Username tertentu seperti `admin`, `root`, `superuser`, dan `system` tidak diperbolehkan.

Jika data tidak sesuai ketentuan, API memberikan respons HTTP 422.

### Validasi Produk Menggunakan Marshmallow

Validasi data produk menggunakan `ProductSchema` yang berada di `app/schemas/product_schema.py`.

Validasi diterapkan pada endpoint POST dan PUT `/api/v1/products`.

Ketentuan validasi meliputi:
- Nama produk wajib berupa teks dengan panjang 1–100 karakter.
- Kategori produk wajib berupa teks dengan panjang 1–100 karakter.
- Harga wajib berupa angka dan tidak boleh negatif.
- Nama produk dan kategori tidak boleh hanya berisi spasi.

Validasi khusus juga menggunakan decorator `@validates` untuk memeriksa nama produk dan kategori.

Jika data tidak sesuai, API mengembalikan respons validasi gagal beserta rincian kesalahan.

## Error Handling dan Logging

Aplikasi memiliki penanganan error secara global:

- HTTP 400: Permintaan tidak valid.
- HTTP 404: Endpoint tidak ditemukan.
- HTTP 405: Metode HTTP tidak diizinkan.
- HTTP 500: Terjadi kesalahan internal server.

Kesalahan server dicatat pada file:

```text
logs/app_error.log
```

Logging juga ditampilkan melalui terminal ketika aplikasi berjalan.

Error handling diterapkan secara global melalui fungsi `register_error_handlers(app)` pada `app/utils/error_handlers.py`.

Penanganan meliputi:
- HTTP 400 untuk JSON atau permintaan yang tidak valid.
- HTTP 404 untuk endpoint yang tidak ditemukan.
- HTTP 405 untuk metode HTTP yang tidak diizinkan.
- HTTP 500 untuk kesalahan internal server.

Kesalahan yang terjadi dicatat menggunakan Python Logging pada `logs/app_error.log`. Pencatatan juga menampilkan informasi traceback untuk membantu proses pemeriksaan kesalahan.

## Pengujian Aplikasi

Pengujian backend dilakukan menggunakan Postman, sedangkan pengujian integrasi frontend dan backend dilakukan melalui browser.

### Pengujian Validasi dan Error Handling

Pengujian dilakukan menggunakan Postman dengan skenario berikut:

1. Mengirim tipe data yang salah pada POST.
2. Mengirim field wajib dalam keadaan kosong.
3. Mengirim JSON dengan format tidak valid.
4. Mengakses endpoint yang tidak tersedia untuk menguji HTTP 404.
5. Menggunakan metode HTTP yang tidak diizinkan untuk menguji HTTP 405.
6. Menjalankan endpoint simulasi kesalahan untuk menguji HTTP 500.
7. Memeriksa pencatatan kesalahan pada file `logs/app_error.log`.
8. Mengirim tipe data yang salah pada PUT.
9. Memperbarui produk menggunakan data yang valid.

Hasil pengujian menunjukkan bahwa validasi POST dan PUT serta penanganan error berhasil dijalankan sesuai skenario.

Bukti pengujian lengkap tersedia pada file `docs/Dokumentasi_Pengujian_Backend.pdf`.

### Pengujian Backend

Skenario pengujian meliputi:

1. Registrasi menggunakan data valid.
2. Registrasi menggunakan data tidak valid.
3. Registrasi menggunakan username yang dilindungi.
4. Pengiriman JSON dengan format rusak.
5. Mengakses endpoint yang tidak tersedia.
6. Menggunakan metode HTTP yang tidak sesuai.
7. Menguji penanganan error server 500.

### Pengujian Frontend

Skenario pengujian yang telah dilakukan:

1. **GET Produk:** Menampilkan data produk dari database MySQL.
2. **POST Produk:** Menambahkan produk beserta kategori melalui formulir frontend.
3. **DELETE Produk:** Menghapus produk berdasarkan ID.
4. **Search:** Mencari produk berdasarkan kata kunci.
5. **Reset:** Mengembalikan tampilan ke seluruh data produk.
6. **Pagination:** Menguji perpindahan halaman menggunakan tombol Selanjutnya dan Sebelumnya.
7. **Refresh Halaman:** Memastikan data tetap tersedia setelah halaman dimuat ulang.

Hasil pengujian menunjukkan bahwa fitur-fitur tersebut berhasil dijalankan sesuai skenario pengujian yang dilakukan.

## Penutup

Proyek Backend Modular App merupakan penerapan materi Dasar Pemrograman Backend, khususnya penggunaan Flask, arsitektur modular, REST API, pengelolaan database MySQL, validasi menggunakan Marshmallow, error handling, dan logging.

Melalui integrasi frontend dan backend, proyek ini juga menerapkan komunikasi data menggunakan Fetch API serta pengelolaan data produk secara dinamis.