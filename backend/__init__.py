from flask import Flask, jsonify
from flask_cors import CORS

from .config import Config
from .database.db import create_database_engine
from .routes.database_routes import database_routes
from .routes.query_routes import query_routes


def create_app(config=None):
    app = Flask(__name__)
    app.config.from_object(Config)
    if config:
        app.config.update(config)

    CORS(app)
    app.extensions["database_engine"] = create_database_engine(app.config["DB_FILE"])
    app.register_blueprint(database_routes, url_prefix="/api/database")
    app.register_blueprint(query_routes, url_prefix="/api/query")

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "error": None})

    @app.errorhandler(404)
    def not_found(_error):
        return jsonify({"error": "Endpoint not found."}), 404

    @app.errorhandler(405)
    def method_not_allowed(_error):
        return jsonify({"error": "Method not allowed."}), 405

    return app

