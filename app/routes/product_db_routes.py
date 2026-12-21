import logging
import os
from flasgger import swag_from
from flask import Blueprint, request
from marshmallow import ValidationError
from flask_jwt_extended import jwt_required

from app.routes.auth_routes import role_required
from app.models.product_model import db
from app.models.category_product_models import Category, ProductItem
from app.schemas.product_schema import ProductSchema
from app.utils.response_helper import success_response, error_response


product_db_bp = Blueprint(
    "product_db",
    __name__,
    url_prefix="/api/v1/products"
)

product_schema = ProductSchema()
logger = logging.getLogger("backend_error_logger")


def product_to_dict(product):
    return {
        "id": product.id,
        "name": product.name,
        "price": product.price,
        "category": product.category.name,
        "category_id": product.category_id
    }

@product_db_bp.route("", methods=["GET"])
@swag_from(
    os.path.abspath(
        os.path.join(
            os.path.dirname(__file__),
            "..",
            "..",
            "docs",
            "products",
            "get_products.yml"
        )
    )
)
@jwt_required()
def get_products():
    products = ProductItem.query.order_by(ProductItem.id.asc()).all()
    data = [product_to_dict(product) for product in products]
    return success_response(data)


@product_db_bp.route("", methods=["POST"])
@swag_from(
    os.path.abspath(
        os.path.join(
            os.path.dirname(__file__),
            "..",
            "..",
            "docs",
            "products",
            "create_product.yml"
        )
    )
)
@jwt_required()
@role_required("admin")
def create_product():
    try:
        data = product_schema.load(request.get_json())

    except ValidationError as err:
        return error_response(
            "Validasi gagal",
            400
        ) if not err.messages else (
            __import__("flask").jsonify({
                "status": "fail",
                "message": "Validasi gagal",
                "errors": err.messages
            }), 400
        )

    try:
        name = data["name"].strip()
        category_name = data["category_name"].strip()
        price = data["price"]

        category = Category.query.filter_by(
            name=category_name
        ).first()

        if category is None:
            category = Category(name=category_name)
            db.session.add(category)
            db.session.flush()

        product = ProductItem(
            name=name,
            price=price,
            category_id=category.id
        )

        db.session.add(product)
        db.session.commit()

        return success_response(
            product_to_dict(product),
            "Produk berhasil ditambahkan",
            201
        )

    except Exception:
        db.session.rollback()
        logger.exception("Gagal menambahkan produk")
        return error_response("Gagal menambahkan produk", 500)


@product_db_bp.route("/<int:product_id>", methods=["PUT"])
@swag_from(
    os.path.abspath(
        os.path.join(
            os.path.dirname(__file__),
            "..",
            "..",
            "docs",
            "products",
            "update_product.yml"
        )
    )
)
@jwt_required()
@role_required("admin")
def update_product(product_id):
    product = db.session.get(ProductItem, product_id)

    if product is None:
        return error_response("Produk tidak ditemukan", 404)

    try:
        data = product_schema.load(request.get_json())

    except ValidationError as err:
        return (
            __import__("flask").jsonify({
                "status": "fail",
                "message": "Validasi gagal",
                "errors": err.messages
            }), 400
        )

    try:
        product.name = data["name"].strip()
        product.price = data["price"]

        category_name = data["category_name"].strip()

        category = Category.query.filter_by(
            name=category_name
        ).first()

        if category is None:
            category = Category(name=category_name)
            db.session.add(category)
            db.session.flush()

        product.category_id = category.id

        db.session.commit()

        return success_response(
            product_to_dict(product),
            "Produk berhasil diperbarui"
        )

    except Exception:
        db.session.rollback()
        logger.exception("Gagal memperbarui produk")
        return error_response("Gagal memperbarui produk", 500)


@product_db_bp.route("/<int:product_id>", methods=["DELETE"])
@swag_from(
    os.path.abspath(
        os.path.join(
            os.path.dirname(__file__),
            "..",
            "..",
            "docs",
            "products",
            "delete_product.yml"
        )
    )
)
@jwt_required()
@role_required("admin")
def delete_product(product_id):
    product = db.session.get(ProductItem, product_id)

    if product is None:
        return error_response("Produk tidak ditemukan", 404)

    try:
        db.session.delete(product)
        db.session.commit()

        return success_response(
            None,
            "Produk berhasil dihapus"
        )

    except Exception:
        db.session.rollback()
        logger.exception("Gagal menghapus produk")
        return error_response("Gagal menghapus produk", 500)

