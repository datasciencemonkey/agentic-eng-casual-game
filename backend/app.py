import pathlib
import uuid
import json

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse

try:
    from backend.database import init_db, get_db
except ImportError:
    from database import init_db, get_db

_PROJECT_ROOT = pathlib.Path(__file__).resolve().parent.parent

app = FastAPI(title="Agentic Engineering P2P — Analytics")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await init_db()


# ---- API Routes ----

@app.post("/api/session")
async def create_session(request: Request):
    body = await request.json()
    session_id = str(uuid.uuid4())
    ip = request.client.host if request.client else "unknown"
    db = await get_db()
    try:
        await db.execute(
            "INSERT INTO sessions (session_id, ip_address, user_agent, referrer, account_tag, industry_tag) VALUES (?, ?, ?, ?, ?, ?)",
            (session_id, ip, body.get("user_agent", ""), body.get("referrer", ""),
             body.get("account_tag"), body.get("industry_tag"))
        )
        await db.commit()
    finally:
        await db.close()
    return {"session_id": session_id}


@app.post("/api/event")
async def track_event(request: Request):
    body = await request.json()
    event_id = str(uuid.uuid4())
    db = await get_db()
    try:
        await db.execute(
            "INSERT INTO events (event_id, session_id, event_type, event_data) VALUES (?, ?, ?, ?)",
            (event_id, body.get("session_id"), body.get("event_type"),
             json.dumps(body.get("event_data", {})))
        )
        await db.commit()
    finally:
        await db.close()
    return {"status": "ok"}


@app.post("/api/engagement")
async def update_engagement(request: Request):
    body = await request.json()
    session_id = body.get("session_id")
    db = await get_db()
    try:
        await db.execute("""
            INSERT INTO engagement (session_id, total_time_seconds, paths_completed, replay_count, reached_reveal, clicked_cta)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(session_id) DO UPDATE SET
                total_time_seconds = excluded.total_time_seconds,
                paths_completed = excluded.paths_completed,
                replay_count = excluded.replay_count,
                reached_reveal = excluded.reached_reveal,
                clicked_cta = excluded.clicked_cta,
                updated_at = datetime('now')
        """, (
            session_id,
            body.get("total_time_seconds", 0),
            json.dumps(body.get("paths_completed", [])),
            body.get("replay_count", 0),
            1 if body.get("reached_reveal") else 0,
            body.get("clicked_cta")
        ))
        await db.commit()
    finally:
        await db.close()
    return {"status": "ok"}


@app.get("/api/stats")
async def get_stats():
    db = await get_db()
    try:
        db.row_factory = lambda cursor, row: dict(
            zip([col[0] for col in cursor.description], row)
        )
        total_sessions = await db.execute_fetchall("SELECT COUNT(*) as count FROM sessions")
        total_events = await db.execute_fetchall("SELECT COUNT(*) as count FROM events")
        event_types = await db.execute_fetchall(
            "SELECT event_type, COUNT(*) as count FROM events GROUP BY event_type ORDER BY count DESC"
        )
        recent_sessions = await db.execute_fetchall(
            "SELECT session_id, started_at, account_tag, industry_tag FROM sessions ORDER BY started_at DESC LIMIT 10"
        )
        engagement_stats = await db.execute_fetchall("""
            SELECT COUNT(*) as total, SUM(reached_reveal) as reached_reveal,
                   AVG(total_time_seconds) as avg_time,
                   SUM(CASE WHEN clicked_cta IS NOT NULL THEN 1 ELSE 0 END) as clicked_cta
            FROM engagement
        """)
        return {
            "total_sessions": total_sessions[0]["count"] if total_sessions else 0,
            "total_events": total_events[0]["count"] if total_events else 0,
            "event_types": event_types,
            "recent_sessions": recent_sessions,
            "engagement": engagement_stats[0] if engagement_stats else {},
        }
    finally:
        await db.close()


# ---- Static Files (catch-all, must be last) ----

# Serve CSS, JS, and other static assets
app.mount("/css", StaticFiles(directory=str(_PROJECT_ROOT / "css")), name="css")
app.mount("/js", StaticFiles(directory=str(_PROJECT_ROOT / "js")), name="js")
app.mount("/audio", StaticFiles(directory=str(_PROJECT_ROOT / "audio")), name="audio")
app.mount("/data", StaticFiles(directory=str(_PROJECT_ROOT / "data")), name="data")


@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    """Serve index.html for all non-API, non-static routes (SPA fallback)."""
    file_path = _PROJECT_ROOT / full_path
    if file_path.is_file():
        return FileResponse(str(file_path))
    return FileResponse(str(_PROJECT_ROOT / "index.html"))
