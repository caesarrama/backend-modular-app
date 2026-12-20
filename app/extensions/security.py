from flask_jwt_extended import JWTManager
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address


# Inisialisasi JWT
jwt = JWTManager()


# Inisialisasi Rate Limiter
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=[
        "200 per day",
        "60 per hour"
    ],
    storage_uri="memory://"
)