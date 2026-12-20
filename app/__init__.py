
import os
import logging

from flask import Flask, jsonify
from flask_cors import CORS

from app.config import Config
from app.extensions.mongo import init_mongo
from app.extensions.security import jwt, limiter
from app.models.product_model import db
from app.models.category_product_models import Category, ProductItem

from app.routes.product_routes import product_bp
from app.routes.product_db_routes import product_db_bp
from app.routes.advanced_routes import advanced_bp
from app.routes.auth_routes import auth_bp
from app.routes.validation_routes import val_bp

from app.utils.error_handlers import register_error_handlers


def configure_logging():
    os.makedirs("logs", exist_ok=True)

    logger = logging.getLogger("backend_error_logger")
    logger.setLevel(logging.ERROR)
    logger.propagate = False

    log_path = os.path.abspath("logs/app_error.log")

    file_handler_exists = any(
        isinstance(handler, logging.FileHandler)
        and handler.baseFilename == log_path
        for handler in logger.handlers
    )

    if not file_handler_exists:
        file_handler = logging.FileHandler(
            log_path,
            encoding="utf-8"
        )
        file_handler.setLevel(logging.ERROR)
        file_handler.setFormatter(logging.Formatter(
            "%(asctime)s [%(levelname)s] %(name)s: %(message)s"
        ))
        logger.addHandler(file_handler)

    stream_handler_exists = any(
        isinstance(handler, logging.StreamHandler)
        and not isinstance(handler, logging.FileHandler)
        for handler in logger.handlers
    )

    if not stream_handler_exists:
        stream_handler = logging.StreamHandler()
        stream_handler.setLevel(logging.ERROR)
        stream_handler.setFormatter(logging.Formatter(
            "%(asctime)s [%(levelname)s] %(name)s: %(message)s"
        ))
        logger.addHandler(stream_handler)


def create_app():
    configure_logging()

    app = Flask(__name__)
    app.config.from_object(Config)

    # Inisialisasi MongoDB
    init_mongo(app)

    # Inisialisasi JWT
    jwt.init_app(app)

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return {
            "status": "fail",
            "message": "Token akses diperlukan."
        }, 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return {
            "status": "fail",
            "message": "Token tidak valid."
        }, 401

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return {
            "status": "fail",
            "message": "Token sudah kedaluwarsa."
        }, 401

    # Inisialisasi Rate Limiter
    limiter.init_app(app)

    # Konfigurasi CORS dengan whitelist
    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": app.config["ALLOWED_ORIGINS"]
            }
        },
        methods=[
            "GET",
            "POST",
            "PUT",
            "DELETE",
            "OPTIONS"
        ],
        allow_headers=[
            "Content-Type",
            "Authorization"
        ],
        supports_credentials=False
    )

    # Security Headers
    @app.after_request
    def add_security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Cache-Control"] = "no-store"

        return response

    # Handler khusus Rate Limit
    @app.errorhandler(429)
    def ratelimit_handler(error):
        return jsonify({
            "status": "fail",
            "code": 429,
            "message": "Terlalu banyak permintaan. Silakan coba lagi nanti."
        }), 429

    # Inisialisasi database
    db.init_app(app)

    # Registrasi Blueprint
    app.register_blueprint(product_bp)
    app.register_blueprint(product_db_bp)
    app.register_blueprint(advanced_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(val_bp)

    # Registrasi global error handler
    register_error_handlers(app)

    with app.app_context():
        db.create_all()

    return app
