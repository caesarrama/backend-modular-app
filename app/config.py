
import os
from datetime import timedelta
from dotenv import load_dotenv

# Membaca konfigurasi dari file .env
load_dotenv()


class Config:

    # Secret Key Flask
    SECRET_KEY = os.getenv("SECRET_KEY")

    # Secret Key JWT
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

    # Validasi secret agar aplikasi tidak berjalan tanpa secret
    if not SECRET_KEY:
        raise RuntimeError("SECRET_KEY belum diatur pada file .env")

    if not JWT_SECRET_KEY:
        raise RuntimeError("JWT_SECRET_KEY belum diatur pada file .env")

    # Konfigurasi Database MySQL
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "mysql+pymysql://root:@localhost/db_backend_stikom"
    )

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Masa berlaku JWT selama 2 jam
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=2)

    # Konfigurasi MongoDB untuk Audit Log
    MONGO_URI = os.getenv(
        "MONGO_URI",
        "mongodb://localhost:27017/"
    )

    MONGO_DB_NAME = os.getenv(
        "MONGO_DB_NAME",
        "db_backend_stikom_logs"
    )

    # Konfigurasi CORS: hanya origin yang diizinkan
    ALLOWED_ORIGINS = [
        origin.strip()
        for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
        if origin.strip()
    ]

    # Validasi daftar origin
    if not ALLOWED_ORIGINS:
        raise RuntimeError("ALLOWED_ORIGINS belum diatur pada file .env")
