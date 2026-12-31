from pathlib import Path

from google import genai

from ..config import ROOT_DIR


def get_notes(config):
    name = config.get("DOMAIN_NOTES_FILE", "")
    if not name:
        return ""
    path = Path(name)
    if not path.is_absolute():
        path = ROOT_DIR / path
    if not path.is_file():
        return ""
    return "\nDatabase notes:\n" + path.read_text(encoding="utf-8").strip() + "\n"


def generate_text(config, prompt):
    if not config.get("GOOGLE_API_KEY"):
        raise ValueError("Set GOOGLE_API_KEY in the backend environment to use Gemini.")
    client = genai.Client(api_key=config["GOOGLE_API_KEY"])
    try:
        response = client.models.generate_content(
            model=config["GEMINI_MODEL"],
            contents=prompt,
            config={"temperature": 0},
        )
        if not response.text:
            raise ValueError("Gemini returned an empty response.")
        return response.text
    finally:
        client.close()


def clean_sql(raw_text):
    sql = raw_text.strip()
    if sql.startswith("```"):
        lines = sql.splitlines()
        if len(lines) >= 3 and lines[-1].strip() == "```":
            sql = "\n".join(lines[1:-1]).strip()
    for label in ("SQLQuery:", "SQL Query:", "SQL:"):
        if sql.lower().startswith(label.lower()):
            sql = sql[len(label):].strip()
            break
    return sql.removesuffix(";").strip()


def generate_sql(config, question, schema):
    prompt = f"""
You are a SQLite expert. Write one SQLite SELECT query that answers the question.
Database schema:
{schema}
{get_notes(config)}
Use only tables and columns in the schema. Return only SQL, without markdown or explanation.
Give result columns short, readable names using AS.
Question: {question}
"""
    return generate_text(config, prompt)


def fix_sql(config, question, schema, bad_sql, error_message):
    prompt = f"""
You are a SQLite expert. This query failed in SQLite.
Database schema:
{schema}
{get_notes(config)}
Question: {question}
Failed query: {bad_sql}
SQLite error: {error_message}
Write a corrected SQLite SELECT query. Return only SQL, without markdown.
"""
    return generate_text(config, prompt)


def explain_result(config, question, sql, frame):
    result_text = "The query returned no rows." if frame.empty else frame.head(20).to_string(index=False)
    prompt = f"""
Answer the user's question in simple English using this result.
Question: {question}
SQL used: {sql}
Total rows returned: {len(frame)}
Result (first 20 rows at most):
{result_text}
Keep the answer to 2-4 sentences. Mention important numbers.
Do not mention SQL or tables in the answer.
"""
    return generate_text(config, prompt)

