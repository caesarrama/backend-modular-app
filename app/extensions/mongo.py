
from pymongo import MongoClient
import logging

logger = logging.getLogger("backend_error_logger")

mongo_client = None
mongo_db = None


def init_mongo(app):
    global mongo_client, mongo_db

    try:
        mongo_client = MongoClient(
            app.config["MONGO_URI"],
            serverSelectionTimeoutMS=3000
        )

        mongo_client.admin.command("ping")

        mongo_db = mongo_client[
            app.config["MONGO_DB_NAME"]
        ]

        logger.info("MongoDB berhasil terhubung.")

    except Exception:
        mongo_client = None
        mongo_db = None

        logger.exception(
            "Koneksi MongoDB gagal."
        )


def get_audit_collection():
    if mongo_db is None:
        return None

    return mongo_db["audit_logs"]
