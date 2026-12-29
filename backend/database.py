import json
import sqlite3
from pathlib import Path
from typing import List, Optional

DB_PATH = Path(__file__).resolve().parent / "udyamsathi.db"


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            preferred_lang TEXT NOT NULL DEFAULT 'hi',
            password_hash TEXT NOT NULL,
            salt TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS ventures (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            business_name TEXT NOT NULL,
            sector TEXT NOT NULL,
            location TEXT NOT NULL,
            verdict TEXT NOT NULL,
            readiness_score INTEGER NOT NULL,
            profile_json TEXT NOT NULL,
            analysis_json TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        )
        """
    )
    conn.commit()
    conn.close()


def create_user(username: str, full_name: str, preferred_lang: str, password_hash: str, salt: str) -> Optional[int]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO users (username, full_name, preferred_lang, password_hash, salt) VALUES (?, ?, ?, ?, ?)",
            (username.lower().strip(), full_name.strip(), preferred_lang, password_hash, salt),
        )
        conn.commit()
        return cur.lastrowid
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()


def get_user_by_username(username: str) -> Optional[dict]:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE username = ?", (username.lower().strip(),))
    row = cur.fetchone()
    conn.close()
    return dict(row) if row else None


def get_user_by_id(user_id: int) -> Optional[dict]:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("SELECT id, username, full_name, preferred_lang, created_at FROM users WHERE id = ?", (user_id,))
    row = cur.fetchone()
    conn.close()
    return dict(row) if row else None


def save_venture(
    user_id: int,
    business_name: str,
    sector: str,
    location: str,
    verdict: str,
    readiness_score: int,
    profile_dict: dict,
    analysis_dict: dict,
) -> int:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO ventures (user_id, business_name, sector, location, verdict, readiness_score, profile_json, analysis_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            business_name,
            sector,
            location,
            verdict,
            readiness_score,
            json.dumps(profile_dict, ensure_ascii=False),
            json.dumps(analysis_dict, ensure_ascii=False),
        ),
    )
    conn.commit()
    vid = cur.lastrowid
    conn.close()
    return vid


def list_ventures(user_id: int) -> List[dict]:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT id, business_name, sector, location, verdict, readiness_score, created_at
        FROM ventures
        WHERE user_id = ?
        ORDER BY id DESC
        """,
        (user_id,),
    )
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return rows


def get_venture_detail(user_id: int, venture_id: int) -> Optional[dict]:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("SELECT * FROM ventures WHERE id = ? AND user_id = ?", (venture_id, user_id))
    row = cur.fetchone()
    conn.close()
    if not row:
        return None
    d = dict(row)
    d["profile"] = json.loads(d.pop("profile_json"))
    d["analysis"] = json.loads(d.pop("analysis_json"))
    return d


def delete_user_ventures(user_id: int) -> int:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("DELETE FROM ventures WHERE user_id = ?", (user_id,))
    deleted = cur.rowcount
    conn.commit()
    conn.close()
    return deleted
