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
        self.assertEqual(d["model_label"], "baseline forecast")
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
        r = client.post(
            "/api/v1/bhav-check",
            json={
                "crop": "onion",
                "mandi_id": "pune",
                "quantity_q": 20,
                "offer_inr_per_q": round(fair * 0.70, 0),
                "sale_point": "farm",
                "lang": "en",
            },
        )
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["verdict"], "red")

    def test_grey_not_eligible_and_low_confidence(self):
        # Not eligible: nasik + onion
        r1 = client.post(
            "/api/v1/bhav-check",
            json={"crop": "onion", "mandi_id": "nasik", "quantity_q": 10, "offer_inr_per_q": 2000},
        )
        self.assertEqual(r1.status_code, 200)
        self.assertEqual(r1.json()["verdict"], "grey")
        self.assertFalse(r1.json()["eligible"])

        # Low confidence: lasalgaon + onion (< 10 folds)
        r2 = client.post(
            "/api/v1/bhav-check",
            json={"crop": "onion", "mandi_id": "lasalgaon", "quantity_q": 10, "offer_inr_per_q": 2500},
        )
        self.assertEqual(r2.status_code, 200)
        self.assertEqual(r2.json()["verdict"], "grey")
        self.assertEqual(r2.json()["reliability"], "Low Confidence")

    def test_needs_confirmation(self):
        r = client.post(
            "/api/v1/bhav-check",
            json={"crop": "onion", "mandi_id": "pune", "quantity_q": 10, "offer_inr_per_q": 50},
        )
        self.assertEqual(r.status_code, 200)
        d = r.json()
        self.assertTrue(d["needs_confirmation"])
        self.assertIsNone(d["verdict"])


if __name__ == "__main__":
    unittest.main()
