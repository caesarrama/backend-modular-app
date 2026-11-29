
from flask import jsonify


def success_response(data=None, message=None, status_code=200):
    response = {
        "status": "success",
        "data": data
    }

    if message:
        response["message"] = message

    return jsonify(response), status_code


def error_response(message, status_code=400):
    return jsonify({
        "status": "fail",
        "message": message
    }), status_code
