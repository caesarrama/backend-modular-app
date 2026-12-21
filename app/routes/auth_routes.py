import os
from flasgger import swag_from

from app.extensions.security import limiter
from functools import wraps
from app.extensions.security import limiter
from functools import wraps
from flasgger import swag_from

from flask import Blueprint, request, jsonify

from flask import Blueprint, request, jsonify
from marshmallow import ValidationError

from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity,
    get_jwt
)

from app.schemas.user_schema import (
    UserRegisterSchema,
    UserLoginSchema
)
from app.services.auth_service import AuthService
from app.services.audit_service import AuditService
from app.models.user_model import User
from app.models.product_model import db


auth_bp = Blueprint(
    "auth",
    __name__,
    url_prefix="/api/v1/auth"
)

register_schema = UserRegisterSchema()
login_schema = UserLoginSchema()


# Decorator untuk membatasi akses berdasarkan role
def role_required(*allowed_roles):
    def decorator(fn):

        @wraps(fn)
        def wrapper(*args, **kwargs):
            claims = get_jwt()

            if claims.get("role") not in allowed_roles:
                return jsonify({
                    "status": "fail",
                    "message": "Anda tidak memiliki hak akses."
                }), 403

            return fn(*args, **kwargs)

        return wrapper

    return decorator


# REGISTER
@auth_bp.route("/register", methods=["POST"])
@swag_from(
    os.path.abspath(
        os.path.join(
            os.path.dirname(__file__),
            "..",
            "..",
            "docs",
            "auth",
            "register.yml"
        )
    )
)
@limiter.limit("5 per minute")
def register():

    if not request.is_json:
        return jsonify({
            "status": "fail",
            "message": "Content-Type harus application/json"
        }), 400

    try:
        data = register_schema.load(request.get_json())

        user = AuthService.register(data)

        return jsonify({
            "status": "success",
            "message": "Registrasi berhasil",
            "data": user.to_dict()
        }), 201

    except ValidationError as error:
        return jsonify({
            "status": "fail",
            "message": "Validasi gagal",
            "errors": error.messages
        }), 422

    except ValueError as error:
        return jsonify({
            "status": "fail",
            "message": str(error)
        }), 409



# LOGIN
@auth_bp.route("/login", methods=["POST"])
@swag_from(
    os.path.abspath(
        os.path.join(
            os.path.dirname(__file__),
            "..",
            "..",
            "docs",
            "auth",
            "login.yml"
        )
    )
)
@limiter.limit("5 per minute")
def login():

    if not request.is_json:
        AuditService.log_login(
            username=None,
            status="failed",
            description="Content-Type bukan application/json"
        )

        return jsonify({
            "status": "fail",
            "message": "Content-Type harus application/json"
        }), 400

    try:
        data = login_schema.load(request.get_json())

        user = AuthService.login(
            data["username"],
            data["password"]
        )

        access_token = create_access_token(
            identity=str(user.id),
            additional_claims={
                "username": user.username,
                "role": user.role
            }
        )

        # Catat login berhasil
        AuditService.log_login(
            username=user.username,
            status="success",
            role=user.role,
            description="Login berhasil"
        )

        return jsonify({
            "status": "success",
            "message": "Login berhasil",
            "access_token": access_token,
            "data": user.to_dict()
        }), 200

    except ValidationError as error:

        raw_data = request.get_json(silent=True) or {}
        username = (
            raw_data.get("username")
            if isinstance(raw_data, dict)
            else None
        )

        # Catat login gagal karena validasi
        AuditService.log_login(
            username=username,
            status="failed",
            description="Validasi login gagal"
        )

        return jsonify({
            "status": "fail",
            "message": "Validasi login gagal",
            "errors": error.messages
        }), 422

    except ValueError as error:

        # Catat login gagal karena username/password salah
        AuditService.log_login(
            username=data.get("username"),
            status="failed",
            description="Username atau password salah"
        )

        return jsonify({
            "status": "fail",
            "message": str(error)
        }), 401


# ADMIN ONLY - Hanya role admin
@auth_bp.route("/admin-only", methods=["GET"])
@swag_from(
    os.path.abspath(
        os.path.join(
            os.path.dirname(__file__),
            "..",
            "..",
            "docs",
            "auth",
            "admin_only.yml"
        )
    )
)
@jwt_required()
@role_required("admin")
def admin_only():

    return jsonify({
        "status": "success",
        "message": "Selamat datang, Admin!",
        "data": get_jwt()
    }), 200

