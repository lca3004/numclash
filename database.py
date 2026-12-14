"""
database.py
ניהול מסד נתונים SQLite עבור משתמשים (ילד / admin), אימות סיסמאות,
מעקב אחר מספר משחקים, זמן משחק, סטטיסטיקת עמודות בלוח הכפל, הישגים ואווטאר.
"""

import hashlib
import json
import os
import secrets
import sqlite3
from typing import Any, Dict, List, Optional

DB_PATH = os.environ.get("MATHMON_DB_PATH", os.path.join(os.path.dirname(__file__), "mathmon.db"))

DEFAULT_AVATAR = {
    "shirt": "blue",
    "hat": "cap",
    "skin": "none",
    "owned": ["shirt_blue", "hat_cap"],
}


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def hash_password(password: str, salt: Optional[str] = None) -> str:
    if salt is None:
        salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000).hex()
    return f"{salt}${digest}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt, _ = stored_hash.split("$", 1)
        return secrets.compare_digest(hash_password(password, salt), stored_hash)
    except ValueError:
        return False


def _ensure_column(conn: sqlite3.Connection, table: str, column: str, col_def: str) -> None:
    cols = [r["name"] for r in conn.execute(f"PRAGMA table_info({table})").fetchall()]
    if column not in cols:
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {col_def}")


def init_db() -> None:
    """יוצר את טבלאות המשתמשים וסטטיסטיקת הכפל ומאתחל חשבונות ברירת מחדל."""
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('child', 'admin')),
                games_played INTEGER NOT NULL DEFAULT 0,
                play_time_seconds INTEGER NOT NULL DEFAULT 0,
                score INTEGER NOT NULL DEFAULT 0,
                creatures_captured INTEGER NOT NULL DEFAULT 0,
                achievements_json TEXT NOT NULL DEFAULT '[]',
                avatar_json TEXT NOT NULL DEFAULT '{}',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        # תמיכה בשדרוג מסד נתונים קיים בלי למחוק נתונים
        _ensure_column(conn, "users", "achievements_json", "TEXT NOT NULL DEFAULT '[]'")
        _ensure_column(conn, "users", "avatar_json", "TEXT NOT NULL DEFAULT '{}'")

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS column_stats (
                user_id INTEGER NOT NULL,
                column_num INTEGER NOT NULL,
                correct_count INTEGER NOT NULL DEFAULT 0,
                wrong_count INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (user_id, column_num),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
            """
        )

        if not conn.execute("SELECT 1 FROM users WHERE username = 'admin'").fetchone():
            conn.execute(
                "INSERT INTO users (username, password_hash, role, avatar_json) VALUES (?, ?, ?, ?)",
                ("admin", hash_password("admin123"), "admin", json.dumps(DEFAULT_AVATAR)),
            )

        if not conn.execute("SELECT 1 FROM users WHERE username = 'player1'").fetchone():
            conn.execute(
                "INSERT INTO users (username, password_hash, role, avatar_json) VALUES (?, ?, ?, ?)",
                ("player1", hash_password("1234"), "child", json.dumps(DEFAULT_AVATAR)),
            )
        conn.commit()


def _parse_user_row(row: sqlite3.Row) -> Dict[str, Any]:
    d = dict(row)
    try:
        d["achievements"] = json.loads(d.pop("achievements_json", "[]") or "[]")
    except json.JSONDecodeError:
        d["achievements"] = []
    try:
        av = json.loads(d.pop("avatar_json", "{}") or "{}")
        d["avatar"] = {**DEFAULT_AVATAR, **av}
    except json.JSONDecodeError:
        d["avatar"] = dict(DEFAULT_AVATAR)
    d.pop("password_hash", None)
    return d


def create_user(username: str, password: str, role: str = "child") -> Optional[Dict[str, Any]]:
    if role not in ("child", "admin"):
        raise ValueError("תפקיד חייב להיות child או admin")
    try:
        with get_connection() as conn:
            conn.execute(
                "INSERT INTO users (username, password_hash, role, avatar_json) VALUES (?, ?, ?, ?)",
                (username.strip(), hash_password(password), role, json.dumps(DEFAULT_AVATAR)),
            )
            conn.commit()
            row = conn.execute("SELECT * FROM users WHERE username = ?", (username.strip(),)).fetchone()
            return _parse_user_row(row) if row else None
    except sqlite3.IntegrityError:
        return None


def authenticate_user(username: str, password: str) -> Optional[Dict[str, Any]]:
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM users WHERE username = ?", (username.strip(),)).fetchone()
        if row and verify_password(password, row["password_hash"]):
            return _parse_user_row(row)
    return None


def get_user_by_id(user_id: int) -> Optional[Dict[str, Any]]:
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        return _parse_user_row(row) if row else None


def increment_games_played(user_id: int) -> None:
    with get_connection() as conn:
        conn.execute("UPDATE users SET games_played = games_played + 1 WHERE id = ?", (user_id,))
        conn.commit()


def add_play_time(user_id: int, seconds: int) -> None:
    if seconds <= 0:
        return
    with get_connection() as conn:
        conn.execute(
            "UPDATE users SET play_time_seconds = play_time_seconds + ? WHERE id = ?",
            (seconds, user_id),
        )
        conn.commit()


def update_progress(user_id: int, score_delta: int = 0, creatures_captured: Optional[int] = None) -> None:
    with get_connection() as conn:
        if creatures_captured is not None:
            conn.execute(
                """
                UPDATE users
                SET score = score + ?,
                    creatures_captured = MAX(creatures_captured, ?)
                WHERE id = ?
                """,
                (score_delta, creatures_captured, user_id),
            )
        else:
            conn.execute("UPDATE users SET score = score + ? WHERE id = ?", (score_delta, user_id))
        conn.commit()


def record_column_attempt(user_id: int, column_num: int, is_correct: bool) -> None:
    if not 1 <= column_num <= 10:
        return
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO column_stats (user_id, column_num, correct_count, wrong_count)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(user_id, column_num) DO UPDATE SET
                correct_count = correct_count + excluded.correct_count,
                wrong_count = wrong_count + excluded.wrong_count
            """,
            (user_id, column_num, 1 if is_correct else 0, 0 if is_correct else 1),
        )
        conn.commit()


def save_achievements(user_id: int, achievements: List[str]) -> None:
    unique = sorted(set(achievements))
    with get_connection() as conn:
        conn.execute("UPDATE users SET achievements_json = ? WHERE id = ?", (json.dumps(unique), user_id))
        conn.commit()


def save_avatar(user_id: int, avatar: Dict[str, Any]) -> None:
    with get_connection() as conn:
        conn.execute("UPDATE users SET avatar_json = ? WHERE id = ?", (json.dumps(avatar), user_id))
        conn.commit()


def get_leaderboard(limit: int = 5) -> List[Dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT username, score, creatures_captured, games_played, play_time_seconds
            FROM users
            WHERE role = 'child'
            ORDER BY score DESC, creatures_captured DESC, play_time_seconds ASC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
        return [dict(r) for r in rows]


def _build_column_analysis(stats_rows: List[sqlite3.Row]) -> str:
    if not stats_rows:
        return "אין עדיין נתוני תרגול"
    strong, weak = [], []
    for r in stats_rows:
        total = r["correct_count"] + r["wrong_count"]
        if total == 0:
            continue
        acc = round((r["correct_count"] / total) * 100)
        label = f"×{r['column_num']} ({acc}%)"
        if acc >= 80:
            strong.append(label)
        elif acc < 60:
            weak.append(label)
    parts = []
    if strong:
        parts.append("חזק: " + ", ".join(strong[:3]))
    if weak:
        parts.append("לתרגול: " + ", ".join(weak[:3]))
    return " | ".join(parts) if parts else "רמה מאוזנת"


def list_all_users_with_stats() -> List[Dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM users ORDER BY role DESC, score DESC, id ASC"
        ).fetchall()
        result = []
        for row in rows:
            u = _parse_user_row(row)
            stats_rows = conn.execute(
                "SELECT column_num, correct_count, wrong_count FROM column_stats WHERE user_id = ? ORDER BY column_num",
                (u["id"],),
            ).fetchall()
            u["analysis"] = _build_column_analysis(stats_rows)
            u["achievements_count"] = len(u["achievements"])
            result.append(u)
        return result


def delete_user_by_id(user_id: int) -> bool:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM users WHERE id = ? AND username != 'admin'", (user_id,))
        conn.commit()
        return cur.rowcount > 0
