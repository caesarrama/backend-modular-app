
import logging

from flask import jsonify, request
from werkzeug.exceptions import HTTPException


logger = logging.getLogger("backend_error_logger")


def register_error_handlers(app):

    @app.errorhandler(400)
    def bad_request_handler(error):
        return jsonify({
            "status": "fail",
            "code": 400,
            "message": getattr(
                error,
                "description",
                "Permintaan tidak valid atau format JSON rusak."
            )
        }), 400

    @app.errorhandler(404)
    def not_found_handler(error):
        return jsonify({
            "status": "error",
            "code": 404,
            "message": (
                f"Endpoint URI '{request.path}' "
                "tidak ditemukan pada server."
            )
        }), 404

    @app.errorhandler(405)
    def method_not_allowed_handler(error):
        return jsonify({
            "status": "error",
            "code": 405,
            "message": (
                f"Metode HTTP '{request.method}' tidak diizinkan "
                f"untuk endpoint '{request.path}'."
            )
        }), 405

    @app.errorhandler(Exception)
    def unhandled_exception_handler(error):

        if isinstance(error, HTTPException):
            status_code = error.code or 500

            if status_code >= 500:
                logger.error(
                    "HTTP Server Error %s pada %s %s: %s",
                    status_code,
                    request.method,
                    request.path,
                    error.description
                )

            return jsonify({
                "status": "error",
                "code": status_code,
                "message": (
                    "Terjadi kesalahan internal pada server."
                    if status_code >= 500
                    else error.description
                )
            }), status_code

        logger.exception(
            "Unhandled Server Error pada %s %s: %s",
            request.method,
            request.path,
            str(error)
        )

        return jsonify({
            "status": "error",
            "code": 500,
            "message": (
                "Terjadi kesalahan internal pada server. "
                "Silakan hubungi administrator."
            )
        }), 500
