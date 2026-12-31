"""Run one real question through the API using the configured Gemini key."""
from backend import create_app


def main():
    app = create_app()
    with app.test_client() as client:
        response = client.post("/api/query/ask", json={
            "question": "How many t-shirts are in stock in total?",
        })
    data = response.get_json()
    if response.status_code != 200:
        print("Gemini workflow failed:", response.status_code, data.get("error"))
        raise SystemExit(1)
    print("SQL:", data["sql"])
    print("Answer:", data["answer"])
    print("Rows:", data["total_rows"])


if __name__ == "__main__":
    main()
