from flask import Blueprint, current_app, jsonify, request
from sqlalchemy.exc import SQLAlchemyError

from ..services.query_service import ask_question, execute_query

query_routes = Blueprint("query", __name__)


def read_request(field):
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or not isinstance(body.get(field), str):
        raise ValueError(f"Provide a {field} string in the JSON request.")
    value = body[field].strip()
    if not value:
        raise ValueError(f"{field.capitalize()} cannot be empty.")
    max_rows = body.get("max_rows", 100)
    if type(max_rows) is not int or not 1 <= max_rows <= current_app.config["MAX_RESULT_ROWS"]:
        raise ValueError("max_rows must be an integer between 1 and 500.")
    return value, max_rows


def handle_error(error):
    if isinstance(error, ValueError):
        return jsonify({"error": str(error)}), 400
    if isinstance(error, SQLAlchemyError):
        return jsonify({"error": "The database could not run the query."}), 422
    return jsonify({"error": "The request could not be completed. Check the backend configuration and Gemini service."}), 502


@query_routes.post("/ask")
def ask():
    try:
        question, max_rows = read_request("question")
        result = ask_question(current_app.extensions["database_engine"], current_app.config, question, max_rows)
        return jsonify(result)
    except Exception as error:
        return handle_error(error)


@query_routes.post("/execute")
def execute():
    try:
        sql, max_rows = read_request("sql")
        result = execute_query(current_app.extensions["database_engine"], sql, max_rows)
        return jsonify(result)
    except Exception as error:
        return handle_error(error)

