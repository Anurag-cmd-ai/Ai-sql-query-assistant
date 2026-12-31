from flask import Blueprint, current_app, jsonify
from sqlalchemy.exc import SQLAlchemyError

from ..database.db import get_schema, get_table_overview, test_connection

database_routes = Blueprint("database", __name__)


def engine():
    return current_app.extensions["database_engine"]


@database_routes.get("/status")
def status():
    connected, message = test_connection(engine())
    return jsonify({"connected": connected, "message": message, "error": None if connected else message}), 200 if connected else 503


@database_routes.get("/tables")
def tables():
    try:
        return jsonify({"tables": get_table_overview(engine()), "error": None})
    except SQLAlchemyError:
        return jsonify({"error": "Could not load database tables."}), 503


@database_routes.get("/schema")
def schema():
    try:
        return jsonify({"schema": get_schema(engine()), "error": None})
    except SQLAlchemyError:
        return jsonify({"error": "Could not load the database schema."}), 503

