from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

from .models import Task, TaskStatus, utc_now_iso

DB_PATH = Path(__file__).resolve().parent.parent / "aionex.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS tasks (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                details TEXT NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                task_id TEXT NOT NULL,
                type TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                payload_json TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS task_outputs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                task_id TEXT NOT NULL,
                agent_name TEXT NOT NULL,
                output_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )


def insert_task(task: Task) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO tasks (id, title, details, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                task.id,
                task.title,
                task.details,
                task.status.value,
                task.created_at,
                task.updated_at,
            ),
        )


def update_task_status(task_id: str, status: TaskStatus, updated_at: str) -> None:
    with get_connection() as conn:
        conn.execute(
            "UPDATE tasks SET status = ?, updated_at = ? WHERE id = ?",
            (status.value, updated_at, task_id),
        )


def add_event(task_id: str, event_type: str, timestamp: str, payload_json: str) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO events (task_id, type, timestamp, payload_json)
            VALUES (?, ?, ?, ?)
            """,
            (task_id, event_type, timestamp, payload_json),
        )


def list_tasks(limit: int = 25) -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, title, details, status, created_at, updated_at
            FROM tasks
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    return [dict(row) for row in rows]


def get_task(task_id: str) -> dict[str, Any] | None:
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT id, title, details, status, created_at, updated_at
            FROM tasks
            WHERE id = ?
            """,
            (task_id,),
        ).fetchone()
    if not row:
        return None
    return dict(row)


def save_agent_output(task_id: str, agent_name: str, output: dict[str, Any]) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO task_outputs (task_id, agent_name, output_json, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (task_id, agent_name, json.dumps(output), utc_now_iso()),
        )


def get_recent_design_director_outputs(
    exclude_task_id: str | None = None,
    limit: int = 5,
) -> list[dict[str, Any]]:
    """Fetch recent design_director outputs for anti-repetition (avoid same layout/style)."""
    with get_connection() as conn:
        if exclude_task_id:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director' AND task_id != ?
                ORDER BY id DESC
                LIMIT ?
                """,
                (exclude_task_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director'
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
    result: list[dict[str, Any]] = []
    for row in rows:
        try:
            parsed = json.loads(row["output_json"])
            result.append(parsed)
        except json.JSONDecodeError:
            continue
    return result


def get_task_outputs(task_id: str) -> dict[str, dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT agent_name, output_json
            FROM task_outputs
            WHERE task_id = ?
            ORDER BY id ASC
            """,
            (task_id,),
        ).fetchall()

    outputs: dict[str, dict[str, Any]] = {
        "manager": {},
        "qualifier": {},
        "offer_builder": {},
        "reviewer": {},
    }
    for row in rows:
        agent_name = row["agent_name"]
        try:
            parsed = json.loads(row["output_json"])
        except json.JSONDecodeError:
            parsed = {}
        outputs[agent_name] = parsed
    return outputs


def get_recent_design_director_outputs(exclude_task_id: str | None = None, limit: int = 5) -> list[dict[str, Any]]:
    """Fetch recent design_director outputs for anti-repetition. Excludes given task."""
    with get_connection() as conn:
        if exclude_task_id:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director' AND task_id != ?
                ORDER BY id DESC
                LIMIT ?
                """,
                (exclude_task_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director'
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
    result: list[dict[str, Any]] = []
    for row in rows:
        try:
            parsed = json.loads(row["output_json"])
            parsed["_task_id"] = row["task_id"]
            result.append(parsed)
        except json.JSONDecodeError:
            continue
    return result


def get_recent_design_director_outputs(exclude_task_id: str | None = None, limit: int = 5) -> list[dict[str, Any]]:
    """Return recent design_director outputs for anti-repetition. Excludes exclude_task_id."""
    with get_connection() as conn:
        if exclude_task_id:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director' AND task_id != ?
                ORDER BY id DESC
                LIMIT ?
                """,
                (exclude_task_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director'
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
    result: list[dict[str, Any]] = []
    for row in rows:
        try:
            parsed = json.loads(row["output_json"])
            parsed["_task_id"] = row["task_id"]
            result.append(parsed)
        except json.JSONDecodeError:
            continue
    return result


def get_recent_design_director_outputs(exclude_task_id: str | None = None, limit: int = 5) -> list[dict[str, Any]]:
    """Return recent design_director outputs for anti-repetition. Excludes exclude_task_id."""
    with get_connection() as conn:
        if exclude_task_id:
            rows = conn.execute(
                """
                SELECT output_json FROM task_outputs
                WHERE agent_name = 'design_director' AND task_id != ?
                ORDER BY id DESC LIMIT ?
                """,
                (exclude_task_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT output_json FROM task_outputs
                WHERE agent_name = 'design_director'
                ORDER BY id DESC LIMIT ?
                """,
                (limit,),
            ).fetchall()
    result: list[dict[str, Any]] = []
    for row in rows:
        try:
            result.append(json.loads(row["output_json"]))
        except json.JSONDecodeError:
            pass
    return result


def get_recent_design_director_outputs(
    exclude_task_id: str | None = None, limit: int = 5
) -> list[dict[str, Any]]:
    """Fetch recent design_director outputs for anti-repetition."""
    with get_connection() as conn:
        if exclude_task_id:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director' AND task_id != ?
                ORDER BY id DESC
                LIMIT ?
                """,
                (exclude_task_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director'
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
    result: list[dict[str, Any]] = []
    for row in rows:
        try:
            parsed = json.loads(row["output_json"])
            parsed["_task_id"] = row["task_id"]
            result.append(parsed)
        except json.JSONDecodeError:
            continue
    return result


def get_recent_design_director_outputs(
    exclude_task_id: str | None = None, limit: int = 5
) -> list[dict[str, Any]]:
    """Return recent design_director outputs for anti-repetition (layout_strategy, section_order)."""
    with get_connection() as conn:
        if exclude_task_id:
            rows = conn.execute(
                """
                SELECT t.task_id, to.output_json
                FROM task_outputs to
                JOIN (SELECT DISTINCT task_id FROM task_outputs WHERE agent_name = 'design_director') t ON t.task_id = to.task_id
                WHERE to.agent_name = 'design_director' AND to.task_id != ?
                ORDER BY to.id DESC
                LIMIT ?
                """,
                (exclude_task_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director'
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
    result: list[dict[str, Any]] = []
    for row in rows:
        try:
            parsed = json.loads(
                row["output_json"] if "output_json" in row.keys() else row[1]
            )
        except (json.JSONDecodeError, (KeyError, IndexError)):
            continue
        result.append(parsed)
    return result


def get_recent_design_director_outputs(
    exclude_task_id: str | None = None,
    limit: int = 5,
) -> list[dict[str, Any]]:
    """Fetch recent design_director outputs for anti-repetition (avoid same layout/archetype)."""
    with get_connection() as conn:
        if exclude_task_id:
            rows = conn.execute(
                """
                SELECT task_id, output_json, created_at
                FROM task_outputs
                WHERE agent_name = 'design_director' AND task_id != ?
                ORDER BY id DESC
                LIMIT ?
                """,
                (exclude_task_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT task_id, output_json, created_at
                FROM task_outputs
                WHERE agent_name = 'design_director'
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()

    result: list[dict[str, Any]] = []
    for row in rows:
        try:
            parsed = json.loads(row["output_json"])
        except json.JSONDecodeError:
            parsed = {}
        result.append({"task_id": row["task_id"], "output": parsed})
    return result


def get_recent_design_director_outputs(exclude_task_id: str | None = None, limit: int = 5) -> list[dict[str, Any]]:
    """Fetch recent design_director outputs for anti-repetition. Excludes given task_id."""
    with get_connection() as conn:
        if exclude_task_id:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director' AND task_id != ?
                ORDER BY id DESC
                LIMIT ?
                """,
                (exclude_task_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director'
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
    result: list[dict[str, Any]] = []
    for row in rows:
        try:
            parsed = json.loads(row["output_json"])
            parsed["_task_id"] = row["task_id"]
            result.append(parsed)
        except json.JSONDecodeError:
            continue
    return result


def get_recent_design_director_outputs(
    exclude_task_id: str | None = None, limit: int = 5
) -> list[dict[str, Any]]:
    """Fetch recent design_director outputs for anti-repetition (avoid same layout/style)."""
    with get_connection() as conn:
        if exclude_task_id:
            rows = conn.execute(
                """
                SELECT to1.task_id, to1.output_json
                FROM task_outputs to1
                WHERE to1.agent_name = 'design_director'
                  AND to1.task_id != ?
                ORDER BY to1.id DESC
                LIMIT ?
                """,
                (exclude_task_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT task_id, output_json
                FROM task_outputs
                WHERE agent_name = 'design_director'
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
    result: list[dict[str, Any]] = []
    for row in rows:
        try:
            parsed = json.loads(row["output_json"])
            result.append(parsed)
        except json.JSONDecodeError:
            continue
    return result
