
from flask import Blueprint, request
from app.models.product_model import db
from app.models.category_product_models import Category, ProductItem
from app.utils.response_helper import success_response, error_response

advanced_bp = Blueprint(
    "advanced",
    __name__,
    url_prefix="/api/v1/advanced"
)


@advanced_bp.route("/products", methods=["GET"])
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

    return {
        "status": "success",
        "data": data,
        "pagination": {
            "current_page": pagination.page,
            "per_page": pagination.per_page,
            "total_items": pagination.total,
            "total_pages": pagination.pages
        }
    }


@advanced_bp.route("/products/transaction-demo", methods=["POST"])
def create_product_transaction():
    data = request.get_json()

    if not data:
        return error_response("Data produk wajib diisi")

    category_name = data.get("category_name")
    product_name = data.get("product_name")
    price = data.get("price")

    if not category_name or not product_name or price is None:
        return error_response("Kategori, nama, dan harga wajib diisi")

    try:
        price = float(price)

        if price < 0:
            return error_response("Harga tidak boleh negatif")

        category = Category.query.filter_by(
            name=category_name
        ).first()

        if category is None:
            category = Category(name=category_name)
            db.session.add(category)
            db.session.flush()

        product = ProductItem(
            name=product_name,
            price=price,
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

    except (ValueError, TypeError):
        db.session.rollback()
        return error_response("Harga harus berupa angka")

    except Exception:
        db.session.rollback()
        return error_response("Transaksi gagal", 500)
