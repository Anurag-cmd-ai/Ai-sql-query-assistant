import sqlite3
from pathlib import Path

import pandas as pd
from sqlalchemy import create_engine, inspect
from sqlalchemy.pool import NullPool


def create_database_engine(db_file):
    """Open the existing SQLite database for reading."""
    path = Path(db_file).resolve()

    def connect():
        return sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)

    return create_engine("sqlite://", creator=connect, poolclass=NullPool)


def test_connection(engine):
    try:
        with engine.connect() as connection:
            connection.exec_driver_sql("SELECT 1")
        return True, "Connected"
    except Exception:
        return False, "Could not open the SQLite database. Check DB_FILE."


def get_table_overview(engine):
    inspector = inspect(engine)
    tables = []
    with engine.connect() as connection:
        for name in inspector.get_table_names():
            columns = [column["name"] for column in inspector.get_columns(name)]
            quoted_name = connection.dialect.identifier_preparer.quote_identifier(name)
            count = connection.exec_driver_sql("SELECT COUNT(*) FROM " + quoted_name).scalar_one()
            tables.append({"table": name, "columns": columns, "rows": count})
    return tables


def get_schema(engine):
    with engine.connect() as connection:
        rows = connection.exec_driver_sql(
            "SELECT sql FROM sqlite_master WHERE type = 'table' "
            "AND name NOT LIKE 'sqlite_%' AND sql IS NOT NULL ORDER BY name"
        ).fetchall()
    return "\n\n".join(row[0] for row in rows)


def run_query(engine, sql, max_rows):
    """Read at most max_rows from the query result."""
    with engine.connect() as connection:
        result = connection.exec_driver_sql(sql)
        # SQL joins can return the same column name more than once.
        columns = []
        for name in result.keys():
            unique_name = name
            suffix = 2
            while unique_name in columns:
                unique_name = f"{name}_{suffix}"
                suffix += 1
            columns.append(unique_name)
        rows = result.fetchmany(max_rows)
    return pd.DataFrame([tuple(row) for row in rows], columns=columns)

