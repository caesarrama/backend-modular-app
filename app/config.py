
import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY")

    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "mysql+pymysql://root:@localhost/db_backend_stikom"
    )

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Konfigurasi JWT Pertemuan 11
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

    # Masa berlaku token selama 2 jam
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
