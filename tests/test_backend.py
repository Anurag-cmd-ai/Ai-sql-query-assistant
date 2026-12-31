import unittest
from unittest.mock import patch

from backend import create_app
from backend.config import ROOT_DIR


class BackendTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app({
            "TESTING": True,
            "DB_FILE": ROOT_DIR / "mystore.db",
            "GOOGLE_API_KEY": "test-key",
        })
        self.client = self.app.test_client()

    def test_health_and_database(self):
        self.assertEqual(self.client.get("/api/health").status_code, 200)
        self.assertTrue(self.client.get("/api/database/status").json["connected"])
        tables = self.client.get("/api/database/tables").json["tables"]
        self.assertEqual({table["table"] for table in tables}, {"t_shirts", "discounts"})
        self.assertIn("CREATE TABLE", self.client.get("/api/database/schema").json["schema"])

    def test_execute_and_limit(self):
        response = self.client.post("/api/query/execute", json={
            "sql": "SELECT brand, price FROM t_shirts ORDER BY t_shirt_id",
            "max_rows": 3,
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["columns"], ["brand", "price"])
        self.assertEqual(response.json["total_rows"], 3)
        self.assertEqual(len(response.json["data"]), 3)

    def test_empty_and_null_results(self):
        empty = self.client.post("/api/query/execute", json={"sql": "SELECT brand FROM t_shirts WHERE 1=0"})
        self.assertEqual(empty.json["data"], [])
        self.assertEqual(empty.json["columns"], ["brand"])
        null = self.client.post("/api/query/execute", json={"sql": "SELECT NULL AS value"})
        self.assertEqual(null.json["data"], [{"value": None}])

    def test_ask_with_one_correction(self):
        replies = ["SELECT missing_column FROM t_shirts", "SELECT COUNT(*) AS total FROM t_shirts", "There are 80 shirts."]
        with patch("backend.services.llm_service.generate_text", side_effect=replies) as generate:
            response = self.client.post("/api/query/ask", json={"question": "How many shirts?"})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json["was_fixed"])
        self.assertEqual(response.json["data"], [{"total": 80}])
        self.assertEqual(generate.call_count, 3)

    def test_question_and_row_settings(self):
        self.assertEqual(self.client.post("/api/query/ask", json={"question": " "}).status_code, 400)
        self.assertEqual(self.client.post("/api/query/execute", json={"sql": "SELECT 1", "max_rows": 0}).status_code, 400)


if __name__ == "__main__":
    unittest.main()
