
from datetime import datetime, timedelta, timezone

import jwt
from flask import Blueprint, request, jsonify, current_app
from marshmallow import ValidationError

from app.schemas.user_schema import UserRegisterSchema
from app.services.auth_service import AuthService


auth_bp = Blueprint(
    "auth",
    __name__,
    url_prefix="/api/v1/auth"
)

register_schema = UserRegisterSchema()


@auth_bp.route("/register", methods=["POST"])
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


@auth_bp.route("/login", methods=["POST"])
def login():
    if not request.is_json:
        return jsonify({
            "status": "fail",
            "message": "Content-Type harus application/json"
        }), 400

    data = request.get_json(silent=True) or {}

    username = data.get("username")
    password = data.get("password")

    if not isinstance(username, str) or not isinstance(password, str):
        return jsonify({
            "status": "fail",
            "message": "Username dan password wajib diisi"
        }), 400

    try:
        user = AuthService.login(username, password)

        token = jwt.encode({
            "user_id": user.id,
            "role": user.role,
            "exp": datetime.now(timezone.utc) + timedelta(hours=2)
        }, current_app.config["SECRET_KEY"], algorithm="HS256")

        return jsonify({
            "status": "success",
            "message": "Login berhasil",
            "token": token,
            "data": user.to_dict()
        }), 200

    except ValueError as error:
        return jsonify({
            "status": "fail",
            "message": str(error)
        }), 401
