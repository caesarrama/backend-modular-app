
import logging
import os
from flasgger import swag_from
from flask import Blueprint, request, jsonify
from marshmallow import ValidationError
from flask_jwt_extended import jwt_required

from app.routes.auth_routes import role_required
from app.models.product_model import db
from app.models.category_product_models import Category, ProductItem
from app.schemas.product_schema import ProductSchema
from app.utils.response_helper import success_response, error_response


advanced_bp = Blueprint(
    "advanced",
    __name__,
    url_prefix="/api/v1/advanced"
)

product_schema = ProductSchema()
logger = logging.getLogger("backend_error_logger")


# Mengambil data produk secara publik tanpa login
@advanced_bp.route("/products", methods=["GET"])
@swag_from(
    os.path.abspath(
        os.path.join(
            os.path.dirname(__file__),
            "..",
            "..",
            "docs",
            "advanced",
            "get_advanced_products.yml"
        )
    )
)
def get_advanced_products():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 5, type=int)
    search = request.args.get("search", "")

    if page < 1 or per_page < 1 or per_page > 100:
        return error_response("Parameter pagination tidak valid")

    query = ProductItem.query

    if search:
        query = query.filter(
            ProductItem.name.ilike(f"%{search}%")
        )

    pagination = query.order_by(ProductItem.id.asc()).paginate(
        page=page,
        per_page=per_page,
        error_out=False
    )

    data = [
        {
            "id": item.id,
            "name": item.name,
            "price": item.price,
            "category": item.category.name
        }
        for item in pagination.items
    ]

    return jsonify({
        "status": "success",
        "data": data,
        "pagination": {
            "current_page": pagination.page,
            "per_page": pagination.per_page,
            "total_items": pagination.total,
            "total_pages": pagination.pages
        }
    })


# Menambahkan produk melalui transaksi (khusus admin)
@advanced_bp.route("/products/transaction-demo", methods=["POST"])
@swag_from(
    os.path.abspath(
        os.path.join(
            os.path.dirname(__file__),
            "..",
            "..",
            "docs",
            "advanced",
            "create_product_transaction.yml"
        )
    )
)
@jwt_required()
@role_required("admin")
def create_product_transaction():
    try:
        data = product_schema.load(request.get_json())

    except ValidationError as err:
        return jsonify({
            "status": "fail",
            "message": "Validasi gagal",
            "errors": err.messages
        }), 400

    try:
        category_name = data["category_name"].strip()

        category = Category.query.filter_by(
            name=category_name
        ).first()

        if category is None:
            category = Category(name=category_name)
            db.session.add(category)
            db.session.flush()

        product = ProductItem(
            name=data["name"].strip(),
            price=data["price"],
            category_id=category.id
        )

        db.session.add(product)
        db.session.commit()

        return success_response(
            {
                "id": product.id,
                "name": product.name,
                "price": product.price,
                "category": category.name
            },
            "Produk berhasil ditambahkan melalui transaksi",
            201
        )

    except Exception:
        db.session.rollback()
        logger.exception("Transaksi penambahan produk gagal")
        return error_response("Transaksi gagal", 500)
