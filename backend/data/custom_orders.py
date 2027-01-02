"""SQLite persistence for user-created MSME orders."""
import json
import os
import sqlite3
from pathlib import Path
from typing import Any


DB_PATH = Path(os.getenv("SENTINELCHAIN_ORDERS_DB", Path(__file__).resolve().parent.parent / "sentinelchain_orders.sqlite3"))


def _connect() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA journal_mode=WAL")
    connection.execute("""CREATE TABLE IF NOT EXISTS custom_orders (
        order_id TEXT PRIMARY KEY,
        payload TEXT NOT NULL,
        analysis TEXT,
        created_at TEXT NOT NULL
    )""")
    return connection


def create_order(order: dict[str, Any]) -> dict[str, Any]:
    with _connect() as connection:
        connection.execute(
            "INSERT INTO custom_orders (order_id, payload, created_at) VALUES (?, ?, ?)",
            (order["id"], json.dumps(order), order["created_at"]),
        )
    return order


def list_orders() -> list[dict[str, Any]]:
    with _connect() as connection:
        rows = connection.execute("SELECT payload, analysis FROM custom_orders ORDER BY created_at DESC").fetchall()
    return [{**json.loads(row["payload"]), **(json.loads(row["analysis"]) if row["analysis"] else {})} for row in rows]


def get_order(order_id: str) -> dict[str, Any] | None:
    with _connect() as connection:
        row = connection.execute("SELECT payload, analysis FROM custom_orders WHERE order_id = ?", (order_id,)).fetchone()
    if not row:
        return None
    return {**json.loads(row["payload"]), **(json.loads(row["analysis"]) if row["analysis"] else {})}


def save_analysis(order_id: str, analysis: dict[str, Any]) -> None:
    with _connect() as connection:
        connection.execute("UPDATE custom_orders SET analysis = ? WHERE order_id = ?", (json.dumps(analysis), order_id))

