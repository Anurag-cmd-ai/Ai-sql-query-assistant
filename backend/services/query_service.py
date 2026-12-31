import json
import time

from sqlalchemy.exc import SQLAlchemyError

from ..database.db import get_schema, run_query
from . import llm_service


def frame_records(frame):
    # Pandas converts missing values to JSON null and handles numeric types.
    return json.loads(frame.to_json(orient="records", date_format="iso"))


def result_response(question, sql, frame, answer, seconds, was_fixed=False):
    return {
        "question": question,
        "sql": sql,
        "answer": answer,
        "data": frame_records(frame),
        "columns": list(frame.columns),
        "total_rows": len(frame),
        "execution_time": round(seconds, 3),
        "was_fixed": was_fixed,
        "error": None,
    }


def ask_question(engine, config, question, max_rows):
    schema = get_schema(engine)
    sql = llm_service.clean_sql(llm_service.generate_sql(config, question, schema))
    was_fixed = False
    start = time.perf_counter()
    try:
        frame = run_query(engine, sql, max_rows)
    except SQLAlchemyError as error:
        sql = llm_service.clean_sql(
            llm_service.fix_sql(config, question, schema, sql, str(error.orig))
        )
        was_fixed = True
        start = time.perf_counter()
        frame = run_query(engine, sql, max_rows)
    seconds = time.perf_counter() - start
    answer = llm_service.explain_result(config, question, sql, frame)
    return result_response(question, sql, frame, answer, seconds, was_fixed)


def execute_query(engine, sql, max_rows):
    start = time.perf_counter()
    frame = run_query(engine, sql, max_rows)
    seconds = time.perf_counter() - start
    answer = f"The query returned {len(frame)} row(s)."
    return result_response("", sql, frame, answer, seconds)

