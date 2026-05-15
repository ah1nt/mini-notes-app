from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

if __package__ in {None, ""}:
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    from mini_notes_executa.summary_engine import summarize_notes
else:
    from mini_notes_executa.summary_engine import summarize_notes


TOOL_ID = "tool-local-mini-notes-summary"

MANIFEST = {
    "name": TOOL_ID,
    "display_name": "Mini Notes Summary Tool",
    "version": "1.0.0",
    "description": "Summarize the current note list for the local Mini Notes Anna App.",
    "author": "SOLO Agent",
    "tools": [
        {
            "name": "summarize_notes",
            "description": "Generate a short rule-based summary for the current notes list.",
            "parameters": [
                {
                    "name": "notes",
                    "type": "array",
                    "description": "Current notes from the frontend UI.",
                    "required": True,
                    "items": {"type": "object"},
                }
            ],
        }
    ],
    "runtime": {
        "type": "binary",
        "min_version": "1.0.0",
    },
}


def make_result(request_id: Any, result: dict[str, Any]) -> dict[str, Any]:
    return {"jsonrpc": "2.0", "id": request_id, "result": result}


def make_error(request_id: Any, code: int, message: str) -> dict[str, Any]:
    return {
        "jsonrpc": "2.0",
        "id": request_id,
        "error": {
            "code": code,
            "message": message,
        },
    }


def handle_request(request: dict[str, Any]) -> dict[str, Any]:
    if request.get("jsonrpc") != "2.0":
        return make_error(request.get("id"), -32600, "Invalid request")

    method = request.get("method")
    request_id = request.get("id")

    if method == "initialize":
        return make_result(
            request_id,
            {
                "protocolVersion": "2.0",
                "serverInfo": {"name": TOOL_ID, "version": "1.0.0"},
                "capabilities": {},
            },
        )

    if method == "describe":
        return make_result(request_id, MANIFEST)

    if method == "health":
        return make_result(
            request_id,
            {
                "status": "healthy",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "version": MANIFEST["version"],
                "tools_count": len(MANIFEST["tools"]),
            },
        )

    if method != "invoke":
        return make_error(request_id, -32601, f"Unknown RPC method: {method}")

    params = request.get("params") or {}
    tool_name = params.get("tool")
    arguments = params.get("arguments") or {}

    if tool_name != "summarize_notes":
        return make_error(request_id, -32601, f"Unknown tool: {tool_name}")

    notes = arguments.get("notes")
    if not isinstance(notes, list):
        return make_error(request_id, -32602, "Parameter 'notes' must be an array")

    result = summarize_notes(notes)
    return make_result(
        request_id,
        {
            "success": True,
            "data": result,
            "tool": "summarize_notes",
        },
    )


def main() -> None:
    try:
        sys.stdout.reconfigure(line_buffering=True)
    except AttributeError:
        pass

    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue

        try:
            request = json.loads(line)
        except json.JSONDecodeError:
            response = make_error(None, -32700, "Parse error")
        else:
            try:
                response = handle_request(request)
            except Exception as exc:  # pragma: no cover
                print(f"[mini-notes] internal error: {exc}", file=sys.stderr)
                response = make_error(request.get("id"), -32603, "Internal error")

        sys.stdout.write(json.dumps(response, ensure_ascii=False) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()
