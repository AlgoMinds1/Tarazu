import sys
import time
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402

client = TestClient(app)


class TestBhavCheck(unittest.TestCase):
    def _get_pune_fair(self) -> float:
        r = client.post(
            "/api/v1/bhav-check",
            json={
                "crop": "onion",
                "mandi_id": "pune",
                "quantity_q": 20,
                "offer_inr_per_q": 2200,
                "sale_point": "farm",
                "lang": "en",
            },
        )
        self.assertEqual(r.status_code, 200)
        data = r.json()
        self.assertIsNotNone(data["fair_take_home_inr_q"])
        return float(data["fair_take_home_inr_q"])

    def test_green_verdict(self):
        fair = self._get_pune_fair()
        t0 = time.perf_counter()
        r = client.post(
            "/api/v1/bhav-check",
            json={
                "crop": "onion",
                "mandi_id": "pune",
                "quantity_q": 20,
                "offer_inr_per_q": round(fair, 0),
                "sale_point": "farm",
                "lang": "en",
            },
        )
        elapsed = time.perf_counter() - t0
        self.assertEqual(r.status_code, 200)
        d = r.json()
        self.assertEqual(d["verdict"], "green")
        self.assertEqual(d["baseline_type"], "naive")
        self.assertEqual(d["model_label"], "baseline forecast (last reported)")
        self.assertEqual(d["reliability"], "high")
        self.assertIn("en", d["reasons"])
        self.assertIn("hi", d["reasons"])
        self.assertIn("mr", d["reasons"])
        self.assertFalse(d["is_mock"])
        self.assertFalse(d["needs_confirmation"])
        self.assertLess(elapsed, 1.0)

    def test_amber_verdict(self):
        fair = self._get_pune_fair()
        r = client.post(
            "/api/v1/bhav-check",
            json={
                "crop": "onion",
                "mandi_id": "pune",
                "quantity_q": 20,
                "offer_inr_per_q": round(fair * 0.90, 0),
                "sale_point": "farm",
                "lang": "en",
            },
        )
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["verdict"], "amber")

    def test_red_verdict(self):
        fair = self._get_pune_fair()
        # 1700 is < 85% of fair (~2258) but > 40% of today's modal (2750 * 0.4 = 1100)
        r = client.post(
            "/api/v1/bhav-check",
            json={
                "crop": "onion",
                "mandi_id": "pune",
                "quantity_q": 20,
                "offer_inr_per_q": round(fair * 0.75, 0),
                "sale_point": "farm",
                "lang": "en",
            },
        )
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["verdict"], "red")

    def test_grey_not_eligible_and_low_reliability(self):
        # Not eligible: nasik + onion
        r1 = client.post(
            "/api/v1/bhav-check",
            json={"crop": "onion", "mandi_id": "nasik", "quantity_q": 10, "offer_inr_per_q": 2000},
        )
        self.assertEqual(r1.status_code, 200)
        self.assertEqual(r1.json()["verdict"], "grey")
        self.assertFalse(r1.json()["eligible"])

        # Low reliability / wide interval: pune + tomato
        r2 = client.post(
            "/api/v1/bhav-check",
            json={"crop": "tomato", "mandi_id": "pune", "quantity_q": 10, "offer_inr_per_q": 800},
        )
        self.assertEqual(r2.status_code, 200)
        self.assertEqual(r2.json()["verdict"], "grey")
        self.assertEqual(r2.json()["reliability"], "low")

    def test_needs_confirmation(self):
        # Below 40% of 2750 (1100)
        r1 = client.post(
            "/api/v1/bhav-check",
            json={"crop": "onion", "mandi_id": "pune", "quantity_q": 10, "offer_inr_per_q": 900},
        )
        self.assertEqual(r1.status_code, 200)
        self.assertTrue(r1.json()["needs_confirmation"])
        self.assertIsNone(r1.json()["verdict"])

        # Above 250% of 2750 (6875)
        r2 = client.post(
            "/api/v1/bhav-check",
            json={"crop": "onion", "mandi_id": "pune", "quantity_q": 10, "offer_inr_per_q": 7500},
        )
        self.assertEqual(r2.status_code, 200)
        self.assertTrue(r2.json()["needs_confirmation"])
        self.assertIsNone(r2.json()["verdict"])


if __name__ == "__main__":
    unittest.main()
