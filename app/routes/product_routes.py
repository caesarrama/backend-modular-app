
from flask import Blueprint

product_bp = Blueprint(
    "products",
    __name__,
    url_prefix="/api/v1/demo"
)


@product_bp.route("/products", methods=["GET"])
def get_demo_products():
    products = [
        {
            "id": 1,
            "name": "Pupuk Organik",
            "price": 25000
        },
        {
            "id": 2,
            "name": "Bibit Jagung",
            "price": 15000
        }
    ]

    return {
        "status": "success",
        "data": products
    }
