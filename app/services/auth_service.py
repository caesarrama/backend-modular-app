
from app.models.user_model import User
from app.repositories.user_repository import UserRepository


class AuthService:

    @staticmethod
    def register(data):
        username = data["username"]
        email = data["email"]

        if UserRepository.find_by_username(username):
            raise ValueError("Username sudah digunakan.")

        if UserRepository.find_by_email(email):
            raise ValueError("Email sudah digunakan.")

        user = User(
            username=username,
            email=email,
            age=data.get("age"),
            role="user"
        )

        user.set_password(data["password"])

        return UserRepository.create(user)

    @staticmethod
    def login(username, password):
        user = UserRepository.find_by_username(username)

        if not user or not user.check_password(password):
            raise ValueError("Username atau password salah.")

        return user
