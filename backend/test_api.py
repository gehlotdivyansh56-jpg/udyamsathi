from fastapi.testclient import TestClient
from main import app


def run_all_tests():
    with TestClient(app) as c:
        # 1. Health & security check
        h_resp = c.get("/api/health")
        assert h_resp.status_code == 200

        # 2. Seeded demo founder login (PBKDF2 + JWT)
        login_resp = c.post("/api/auth/login", json={"username": "asha", "password": "1234"})
        assert login_resp.status_code == 200
        token = login_resp.json()["token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 3. Voice parse + PII redaction shield
        preset = c.get("/api/presets").json()["presets"][0]
        pv = c.post("/api/parse-voice", json={"transcript": preset["transcript_hi"], "language": "hi"})
        assert pv.status_code == 200
        pv_data = pv.json()
        assert len(pv_data["pii_redactions"]) >= 1

        # 4. 5-Agent analysis + Venture Vault persistence
        an = c.post("/api/analyze", json=pv_data["profile"], headers=headers)
        assert an.status_code == 200
        d = an.json()
        assert len(d["agent_trace"]) == 5
        assert d["saved_venture_id"] is not None
        assert 0 <= d["readiness"]["total_score"] <= 100

        # 5. Vault listing & Right to Erasure
        vault = c.get("/api/vault", headers=headers).json()
        assert len(vault["ventures"]) >= 1

        # 6. AI Pitch Coach evaluation
        ce = c.post(
            "/api/coach-evaluate",
            json={
                "profile": pv_data["profile"],
                "question": d["coach_questions"][0],
                "user_answer": "Hamara achar shuddh hai aur 25 rupaye margin hai",
                "recommended_price_inr": d["critic"]["recommended_price_inr"],
            },
        )
        assert ce.status_code == 200
        assert 1 <= ce.json()["score_out_of_10"] <= 10

        er = c.delete("/api/vault", headers=headers)
        assert er.status_code == 200

        print(
            "ALL TESTS PASSED | Readiness:",
            d["readiness"]["total_score"],
            "| Agents:",
            len(d["agent_trace"]),
            "| PII Redacted:",
            pv_data["pii_redactions"],
            "| Coach Score:",
            ce.json()["score_out_of_10"],
        )


if __name__ == "__main__":
    run_all_tests()
