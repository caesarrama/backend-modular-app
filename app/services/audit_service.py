
from datetime import datetime, timezone
import logging

from flask import request

from app.extensions.mongo import get_audit_collection


logger = logging.getLogger("backend_error_logger")


class AuditService:

    @staticmethod
    def log_login(
        username,
        status,
        role=None,
        description=None
    ):
        collection = get_audit_collection()

        if collection is None:
            logger.error(
                "Audit log tidak tersimpan karena MongoDB tidak tersedia."
            )
            return False

        try:
            audit_data = {
                "username": username,
                "activity": "login",
                "status": status,
                "role": role,
                "description": description,
                "ip_address": request.remote_addr,
                "user_agent": request.headers.get("User-Agent"),
                "timestamp": datetime.now(timezone.utc)
            }

            collection.insert_one(audit_data)

            return True

        except Exception:
            logger.exception("Gagal menyimpan audit log.")
            return False
