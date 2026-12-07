
from marshmallow import (
    Schema,
    fields,
    validate,
    validates,
    ValidationError,
    EXCLUDE
)


class ProductSchema(Schema):

    class Meta:
        unknown = EXCLUDE

    name = fields.Str(
        required=True,
        validate=validate.Length(
            min=1,
            max=100,
            error="Nama produk harus 1 sampai 100 karakter."
        ),
        error_messages={
            "required": "Nama produk wajib diisi.",
            "invalid": "Nama produk harus berupa teks."
        }
    )

    category_name = fields.Str(
        required=True,
        validate=validate.Length(
            min=1,
            max=100,
            error="Kategori harus 1 sampai 100 karakter."
        ),
        error_messages={
            "required": "Kategori produk wajib diisi.",
            "invalid": "Kategori harus berupa teks."
        }
    )

    price = fields.Float(
        required=True,
        allow_nan=False,
        validate=validate.Range(
            min=0,
            error="Harga tidak boleh negatif."
        ),
        error_messages={
            "required": "Harga produk wajib diisi.",
            "invalid": "Harga harus berupa angka."
        }
    )

    @validates("name")
    def validate_product_name(self, value, **kwargs):
        if not value.strip():
            raise ValidationError(
                "Nama produk tidak boleh hanya berisi spasi."
            )

    @validates("category_name")
    def validate_category_name(self, value, **kwargs):
        if not value.strip():
            raise ValidationError(
                "Kategori tidak boleh hanya berisi spasi."
            )

