
from flask import Blueprint, request

from app.models.product_model import db
from app.models.category_product_models import Category, ProductItem

from app.utils.response_helper import success_response, error_response


product_db_bp = Blueprint(
    "product_db",
    __name__,
    url_prefix="/api/v1/products"
)


# Mengubah objek produk menjadi JSON
def product_to_dict(product):
    return {
        "id": product.id,
        "name": product.name,
        "price": product.price,
        "category": product.category.name,
        "category_id": product.category_id
    }


# GET: Menampilkan semua produk
@product_db_bp.route("", methods=["GET"])
def get_products():
    products = ProductItem.query.order_by(
        ProductItem.id.asc()
    ).all()

    data = [product_to_dict(product) for product in products]

    return success_response(data)


# POST: Menambahkan produk
@product_db_bp.route("", methods=["POST"])
def create_product():
    data = request.get_json(silent=True)

    if not data:
        return error_response("Data produk wajib diisi")

    name = data.get("name")
    category_name = data.get("category_name")
    price = data.get("price")

    if not name or not category_name or price is None:
        return error_response(
            "Nama, kategori, dan harga produk wajib diisi"
        )

    try:
        price = float(price)

        if price < 0:
            return error_response("Harga tidak boleh negatif")

        category = Category.query.filter_by(
            name=category_name.strip()
        ).first()

        if category is None:
            category = Category(name=category_name.strip())
            db.session.add(category)
            db.session.flush()

        product = ProductItem(
            name=name.strip(),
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

    except (ValueError, TypeError):
        db.session.rollback()
        return error_response("Harga produk harus berupa angka")

    except Exception:
        db.session.rollback()
        return error_response("Gagal menambahkan produk", 500)


# PUT: Mengubah data produk
@product_db_bp.route("/<int:product_id>", methods=["PUT"])
def update_product(product_id):
    product = db.session.get(ProductItem, product_id)

    if product is None:
        return error_response("Produk tidak ditemukan", 404)

    data = request.get_json(silent=True)

    if not data:
        return error_response("Data produk wajib diisi")

    name = data.get("name")
    category_name = data.get("category_name")
    price = data.get("price")

    if not name or not category_name or price is None:
        return error_response(
            "Nama, kategori, dan harga produk wajib diisi"
        )

    try:
        price = float(price)

        if price < 0:
            return error_response("Harga tidak boleh negatif")

        category = Category.query.filter_by(
            name=category_name.strip()
        ).first()

        if category is None:
            category = Category(name=category_name.strip())
            db.session.add(category)
            db.session.flush()

        product.name = name.strip()
        product.price = price
        product.category_id = category.id

        db.session.commit()

        return success_response(
            product_to_dict(product),
            "Produk berhasil diperbarui"
        )

    except (ValueError, TypeError):
        db.session.rollback()
        return error_response("Harga produk harus berupa angka")

    except Exception:
        db.session.rollback()
        return error_response("Gagal memperbarui produk", 500)


# DELETE: Menghapus produk
@product_db_bp.route("/<int:product_id>", methods=["DELETE"])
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
        return error_response("Gagal menghapus produk", 500)
