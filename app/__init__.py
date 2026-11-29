
import os
import logging

from flask import Flask
from flask_cors import CORS

from app.config import Config
from app.models.product_model import db
from app.models.category_product_models import Category, ProductItem

from app.routes.product_routes import product_bp
from app.routes.product_db_routes import product_db_bp
from app.routes.advanced_routes import advanced_bp

from app.utils.error_handlers import register_error_handlers


def configure_logging():
    os.makedirs("logs", exist_ok=True)

    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
        handlers=[
            logging.FileHandler(
                "logs/app_error.log",
                encoding="utf-8"
            ),
            logging.StreamHandler()
        ]
    )


def create_app():
    configure_logging()

    app = Flask(__name__)

    app.config.from_object(Config)

    CORS(app)

    db.init_app(app)

    app.register_blueprint(product_bp)
    app.register_blueprint(product_db_bp)
    app.register_blueprint(advanced_bp)

    register_error_handlers(app)

    with app.app_context():
        db.create_all()

    return app
