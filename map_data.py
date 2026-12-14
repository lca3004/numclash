"""
map_data.py
הגדרת מפת העולם, 5 יצורים רגילים, בוס שנפתח רק לאחר הבסת 5 יצורים,
תיבות כפל/תרגול, תחנת ריפוי וחנות שדרוגים.
"""

WORLD_MAP = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 2, 2, 1, 0, 0, 0, 2, 2, 0, 0, 0, 1],
    [1, 0, 1, 0, 2, 2, 1, 0, 1, 0, 2, 2, 0, 1, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 3, 3, 3, 0, 0, 0, 1, 1, 0, 0, 0, 1],
    [1, 2, 2, 0, 3, 3, 3, 0, 2, 0, 1, 0, 0, 2, 2, 1],
    [1, 2, 2, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 2, 1],
    [1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 3, 3, 0, 0, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 2, 2, 0, 3, 3, 0, 1, 0, 1],
    [1, 0, 1, 2, 2, 0, 0, 2, 2, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 2, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
]

INITIAL_CREATURES = [
    {"id": "c1", "name": "עליף", "element": "עשב", "color": "#16A34A", "max_hearts": 3, "row": 2, "col": 4, "difficulty": 1, "is_boss": False, "desc": "יצור יער ידידותי המתחבא בדשא."},
    {"id": "c2", "name": "מימו", "element": "מים", "color": "#0284C7", "max_hearts": 3, "row": 6, "col": 4, "difficulty": 1, "is_boss": False, "desc": "יצור מים זריז ליד האגם."},
    {"id": "c3", "name": "להבון", "element": "אש", "color": "#EA580C", "max_hearts": 4, "row": 5, "col": 13, "difficulty": 2, "is_boss": False, "desc": "יצור אש אנרגטי עם 4 לבבות."},
    {"id": "c4", "name": "ברקיק", "element": "ברק", "color": "#EAB308", "max_hearts": 4, "row": 9, "col": 8, "difficulty": 2, "is_boss": False, "desc": "יצור חשמלי מהיר בדשא הגבוה."},
    {"id": "c5", "name": "סלעון", "element": "אדמה", "color": "#78716C", "max_hearts": 4, "row": 10, "col": 13, "difficulty": 2, "is_boss": False, "desc": "יצור אבן קשוח בדרום-מזרח המפה."},
    {"id": "boss", "name": "מגה-קלקול (בוס)", "element": "דרקון", "color": "#9333EA", "max_hearts": 5, "row": 1, "col": 14, "difficulty": 3, "is_boss": True, "desc": "הבוס האגדי! מופיע רק לאחר הבסת 5 יצורים שונים."},
]

INITIAL_CHESTS = [
    {"id": "ch2", "column": 2, "row": 1, "col": 3},
    {"id": "ch3", "column": 3, "row": 6, "col": 1},
    {"id": "ch4", "column": 4, "row": 10, "col": 3},
    {"id": "ch5", "column": 5, "row": 3, "col": 7},
    {"id": "ch6", "column": 6, "row": 10, "col": 9},
    {"id": "ch7", "column": 7, "row": 5, "col": 11},
    {"id": "ch8", "column": 8, "row": 1, "col": 11},
    {"id": "ch9", "column": 9, "row": 8, "col": 14},
]

SPECIAL_STATIONS = [
    {"id": "shop", "kind": "shop", "label": "חנות", "row": 3, "col": 4},
    {"id": "heal", "kind": "heal", "label": "ריפוי", "row": 6, "col": 7},
]
