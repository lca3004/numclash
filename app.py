"""
app.py
שרת הווב הראשי (Flask) עבור MathMon.
כולל אימות משתמשים, מעקב משחקים וזמן משחק, רמות כיתה, קלפים מיוחדים,
חנות אקססוריז וסקינים, 20 הישגים, טבלת שיאים ודשבורד אנליטי למנהל (Admin).
"""

import os
from functools import wraps
from flask import Flask, jsonify, render_template, request, session

import database as db
from map_data import INITIAL_CHESTS, INITIAL_CREATURES, PLAYER_START, SPECIAL_STATIONS, WORLD_MAP
from math_engine import (
    generate_column_streak_questions,
    generate_reward_cards,
    generate_solvable_target,
    generate_starter_cards,
    make_special_card,
    safe_eval_expression,
)

app = Flask(__name__)
app.secret_key = os.environ.get("MATHMON_SECRET_KEY", "mathmon-dev-secret-key-2026")

db.init_db()


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if "role" not in session:
            return jsonify({"error": "נדרשת התחברות"}), 401
        return fn(*args, **kwargs)
    return wrapper


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if session.get("role") != "admin":
            return jsonify({"error": "גישה למנהל (admin) בלבד"}), 403
        return fn(*args, **kwargs)
    return wrapper


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/register", methods=["POST"])
def api_register():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if len(username) < 2 or len(password) < 3:
        return jsonify({"error": "שם משתמש חייב להכיל לפחות 2 תווים וסיסמה לפחות 3 תווים."}), 400

    user = db.create_user(username, password, role="child")
    if not user:
        return jsonify({"error": "שם המשתמש כבר קיים במערכת."}), 409

    session["user_id"] = user["id"]
    session["username"] = user["username"]
    session["role"] = user["role"]
    return jsonify({"user": user})


@app.route("/api/login", methods=["POST"])
def api_login():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    user = db.authenticate_user(username, password)
    if not user:
        return jsonify({"error": "שם משתמש או סיסמה שגויים."}), 401

    session["user_id"] = user["id"]
    session["username"] = user["username"]
    session["role"] = user["role"]
    return jsonify({"user": user})


@app.route("/api/guest", methods=["POST"])
def api_guest():
    session.clear()
    session["user_id"] = None
    session["username"] = "אורח"
    session["role"] = "guest"
    session["guest_games"] = 0
    session["guest_time"] = 0
    return jsonify({
        "user": {
            "id": None,
            "username": "אורח",
            "role": "guest",
            "games_played": 0,
            "play_time_seconds": 0,
            "score": 0,
            "creatures_captured": 0,
            "achievements": [],
            "avatar": dict(db.DEFAULT_AVATAR),
        }
    })


@app.route("/api/logout", methods=["POST"])
def api_logout():
    session.clear()
    return jsonify({"ok": True})


@app.route("/api/me", methods=["GET"])
def api_me():
    role = session.get("role")
    if not role:
        return jsonify({"user": None})
    if role == "guest":
        return jsonify({
            "user": {
                "id": None,
                "username": "אורח",
                "role": "guest",
                "games_played": session.get("guest_games", 0),
                "play_time_seconds": session.get("guest_time", 0),
                "score": 0,
                "creatures_captured": 0,
                "achievements": [],
                "avatar": dict(db.DEFAULT_AVATAR),
            }
        })
    user = db.get_user_by_id(session["user_id"])
    if not user:
        session.clear()
        return jsonify({"user": None})
    return jsonify({"user": user})


@app.route("/api/game/start", methods=["POST"])
@login_required
def api_game_start():
    if session.get("role") == "guest":
        session["guest_games"] = session.get("guest_games", 0) + 1
        games_played = session["guest_games"]
    else:
        db.increment_games_played(session["user_id"])
        user = db.get_user_by_id(session["user_id"])
        games_played = user["games_played"] if user else 1

    starter_cards = generate_starter_cards(6)
    return jsonify({
        "world_map": WORLD_MAP,
        "player_start": PLAYER_START,
        "creatures": INITIAL_CREATURES,
        "chests": INITIAL_CHESTS,
        "stations": SPECIAL_STATIONS,
        "starter_cards": starter_cards,
        "games_played": games_played,
    })


@app.route("/api/heartbeat", methods=["POST"])
@login_required
def api_heartbeat():
    data = request.get_json(silent=True) or {}
    seconds = max(0, min(int(data.get("seconds", 0)), 60))

    if session.get("role") == "guest":
        session["guest_time"] = session.get("guest_time", 0) + seconds
        return jsonify({"play_time_seconds": session["guest_time"]})

    db.add_play_time(session["user_id"], seconds)
    user = db.get_user_by_id(session["user_id"])
    return jsonify({"play_time_seconds": user["play_time_seconds"] if user else 0})


@app.route("/api/chest/questions", methods=["POST"])
@login_required
def api_chest_questions():
    data = request.get_json(silent=True) or {}
    column = int(data.get("column", 2))
    grade_level = str(data.get("grade_level", "3-4"))
    questions = generate_column_streak_questions(column, count=3, grade_level=grade_level)
    return jsonify({"questions": questions})


@app.route("/api/stats/column", methods=["POST"])
@login_required
def api_stats_column():
    data = request.get_json(silent=True) or {}
    column = int(data.get("column", 2))
    correct = bool(data.get("correct", True))
    if session.get("role") in ("child", "admin") and session.get("user_id"):
        db.record_column_attempt(session["user_id"], column, correct)
    return jsonify({"ok": True})


@app.route("/api/chest/reward", methods=["POST"])
@login_required
def api_chest_reward():
    data = request.get_json(silent=True) or {}
    column = int(data.get("column", 2))
    cards = generate_reward_cards(column, count=3)
    if session.get("role") in ("child", "admin") and session.get("user_id"):
        db.update_progress(session["user_id"], score_delta=60)
    return jsonify({"cards": cards})


@app.route("/api/shop/card", methods=["POST"])
@login_required
def api_shop_card():
    data = request.get_json(silent=True) or {}
    kind = str(data.get("kind", "joker"))
    if kind not in ("joker", "double_dmg", "reroll"):
        return jsonify({"error": "סוג קלף לא חוקי"}), 400
    return jsonify({"card": make_special_card(kind)})


@app.route("/api/achievements/save", methods=["POST"])
@login_required
def api_save_achievements():
    data = request.get_json(silent=True) or {}
    achievements = [str(x) for x in data.get("achievements", [])]
    if session.get("role") in ("child", "admin") and session.get("user_id"):
        db.save_achievements(session["user_id"], achievements)
    return jsonify({"ok": True})


@app.route("/api/avatar/save", methods=["POST"])
@login_required
def api_save_avatar():
    data = request.get_json(silent=True) or {}
    avatar = data.get("avatar") or {}
    if session.get("role") in ("child", "admin") and session.get("user_id"):
        db.save_avatar(session["user_id"], avatar)
    return jsonify({"ok": True})


@app.route("/api/leaderboard", methods=["GET"])
@login_required
def api_leaderboard():
    return jsonify({"leaders": db.get_leaderboard(5)})


@app.route("/api/battle/target", methods=["POST"])
@login_required
def api_battle_target():
    data = request.get_json(silent=True) or {}
    hand = [int(x) for x in data.get("hand", []) if x is not None]
    difficulty = int(data.get("difficulty", 1))
    grade_level = str(data.get("grade_level", "3-4"))
    force_three = bool(data.get("force_three_cards", False))
    target, hint = generate_solvable_target(
        hand, difficulty=difficulty, grade_level=grade_level, force_three_cards=force_three
    )
    return jsonify({"target": target, "hint": hint})


@app.route("/api/battle/evaluate", methods=["POST"])
@login_required
def api_battle_evaluate():
    data = request.get_json(silent=True) or {}
    expr = str(data.get("expression", ""))
    target = float(data.get("target", 0))
    defeated = bool(data.get("defeated", False))
    captured_count = int(data.get("captured_count", 0))

    result = safe_eval_expression(expr)
    if result is None:
        return jsonify({"valid": False, "hit": False, "result": None, "error": "ביטוי לא חוקי (בדקו סוגריים או חלוקה באפס)"})

    hit = abs(result - target) < 1e-6
    if hit and session.get("role") in ("child", "admin") and session.get("user_id"):
        delta = 150 if defeated else 50
        db.update_progress(session["user_id"], score_delta=delta, creatures_captured=captured_count)

    display_res = int(result) if result.is_integer() else round(result, 2)
    return jsonify({"valid": True, "hit": hit, "result": display_res})


@app.route("/api/admin/users", methods=["GET"])
@admin_required
def api_admin_users():
    return jsonify({"users": db.list_all_users_with_stats()})


@app.route("/api/admin/users/<int:user_id>", methods=["DELETE"])
@admin_required
def api_admin_delete_user(user_id: int):
    deleted = db.delete_user_by_id(user_id)
    if not deleted:
        return jsonify({"error": "לא ניתן למחוק משתמש זה"}), 400
    return jsonify({"ok": True})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
