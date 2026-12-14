"""
math_engine.py
מנוע החשבון של המשחק:
1. יצירת רצף תרגילים מותאם כיתה/רמה (א'-ב': חיבור/חיסור, ג'-ד': לוח כפל עד 100, ה'-ו': חילוק וסדר פעולות).
2. חישוב בטוח של ביטויים חשבוניים שנבנו מקלפים.
3. יצירת מספר מטרה (Target) מותאם רמה שמובטח שניתן להגיע אליו בעזרת הקלפים שביד השחקן.
4. יצירת קלפי פרס כולל קלפים מיוחדים (ג'וקר, כוח ×2, רענון מטרה).
"""

import ast
import operator
import random
from typing import Any, Dict, List, Optional, Tuple

ALLOWED_OPERATORS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
}


def generate_column_streak_questions(column: int, count: int = 3, grade_level: str = "3-4") -> List[Dict[str, Any]]:
    """
    מייצר רצף של שאלות לפי רמת הכיתה:
    - "1-2": חיבור וחיסור עם בסיס העמודה (למשל +7 / -7 עד 30)
    - "3-4": לוח הכפל עד 100 מאותה עמודה (ברירת מחדל)
    - "5-6": חילוק מדויק מאותה עמודה וסדר פעולות חשבון
    """
    if not 1 <= column <= 10:
        raise ValueError("עמודה חייבת להיות בין 1 ל-10.")

    questions: List[Dict[str, Any]] = []
    multipliers = random.sample(range(1, 11), k=min(count, 10))

    if grade_level == "1-2":
        for m in multipliers:
            if random.random() < 0.6:
                questions.append({
                    "prompt": f"{column} + {m} = ?",
                    "answer": column + m,
                    "column": column,
                })
            else:
                big = column + m
                questions.append({
                    "prompt": f"{big} - {column} = ?",
                    "answer": m,
                    "column": column,
                })
        return questions

    if grade_level == "5-6":
        for idx, m in enumerate(multipliers):
            if idx % 2 == 0:
                product = column * m
                questions.append({
                    "prompt": f"{product} ÷ {column} = ?",
                    "answer": m,
                    "column": column,
                })
            else:
                extra = random.randint(2, 9)
                questions.append({
                    "prompt": f"{extra} + {column} × {m} = ?",
                    "answer": extra + column * m,
                    "column": column,
                })
        return questions

    # ברירת מחדל: כיתות ג'-ד' — לוח הכפל עד 100 מאותה עמודה
    for m in multipliers:
        questions.append({
            "prompt": f"{column} × {m} = ?",
            "answer": column * m,
            "column": column,
            "multiplier": m,
        })
    return questions


def safe_eval_expression(expr: str) -> Optional[float]:
    cleaned = expr.replace("×", "*").replace("÷", "/").strip()
    if not cleaned:
        return None
    try:
        node = ast.parse(cleaned, mode="eval").body
        return _eval_ast_node(node)
    except (SyntaxError, ZeroDivisionError, ValueError, TypeError):
        return None


def _eval_ast_node(node: ast.AST) -> float:
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return float(node.value)
    if isinstance(node, ast.BinOp) and type(node.op) in ALLOWED_OPERATORS:
        left = _eval_ast_node(node.left)
        right = _eval_ast_node(node.right)
        if isinstance(node.op, ast.Div) and right == 0:
            raise ZeroDivisionError("חלוקה באפס")
        return float(ALLOWED_OPERATORS[type(node.op)](left, right))
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        return -_eval_ast_node(node.operand)
    raise ValueError("ביטוי לא חוקי")


def generate_solvable_target(
    hand_values: List[int],
    difficulty: int = 1,
    grade_level: str = "3-4",
    force_three_cards: bool = False,
) -> Tuple[int, str]:
    if len(hand_values) < 2:
        val = hand_values[0] if hand_values else 5
        return val, str(val)

    use_three = force_three_cards or (difficulty >= 3 and len(hand_values) >= 3) or (grade_level == "5-6" and difficulty >= 2 and len(hand_values) >= 3)
    num_cards = 3 if (use_three and len(hand_values) >= 3) else 2
    chosen = random.sample(hand_values, k=num_cards)

    if num_cards == 2:
        a, b = chosen
        ops = ["+"] if grade_level == "1-2" else ["+", "*"]
        if a != b:
            ops.append("-")
        op = random.choice(ops)
        if op == "-":
            hi, lo = max(a, b), min(a, b)
            return hi - lo, f"{hi} - {lo}"
        if op == "+":
            return a + b, f"{a} + {b}"
        return a * b, f"{a} × {b}"

    a, b, c = chosen
    if grade_level == "1-2":
        return a + b + c, f"{a} + {b} + {c}"

    patterns = [
        (a * b + c, f"{a} × {b} + {c}"),
        (a + b + c, f"{a} + {b} + {c}"),
    ]
    if a * b > c:
        patterns.append((a * b - c, f"{a} × {b} - {c}"))
    target, hint = random.choice(patterns)
    return int(target), hint


def make_number_card(value: int) -> Dict[str, Any]:
    return {"type": "number", "value": value, "label": str(value)}


def make_special_card(kind: str) -> Dict[str, Any]:
    if kind == "joker":
        return {"type": "joker", "value": None, "label": "🃏"}
    if kind == "double_dmg":
        val = random.randint(2, 9)
        return {"type": "double_dmg", "value": val, "label": f"{val} ⚡×2"}
    if kind == "reroll":
        return {"type": "reroll", "value": None, "label": "🔄 מטרה"}
    return make_number_card(random.randint(2, 9))


def generate_starter_cards(count: int = 6) -> List[Dict[str, Any]]:
    nums = random.sample(range(2, 10), k=max(2, count - 2))
    cards = [make_number_card(v) for v in nums]
    cards.append(make_special_card("joker"))
    cards.append(make_special_card("double_dmg"))
    return cards


def generate_reward_cards(column: int, count: int = 3) -> List[Dict[str, Any]]:
    pool = [column] + random.sample(range(1, 11), k=max(1, count - 1))
    random.shuffle(pool)

    cards: List[Dict[str, Any]] = []
    special_kind = random.choice(["joker", "double_dmg", "reroll"])

    if column >= 6 or random.random() < 0.4:
        cards.append(make_special_card(special_kind))
        for v in pool[: count - 1]:
            cards.append(make_number_card(v))
    else:
        for v in pool[:count]:
            cards.append(make_number_card(v))

    return cards
