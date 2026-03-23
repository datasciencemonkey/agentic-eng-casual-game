import os
import pathlib
import uuid
import json
import hmac
import hashlib

from fastapi import FastAPI, Request, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse

try:
    from backend.database import init_db, get_pool, close_db
except ImportError:
    from database import init_db, get_pool, close_db

_PROJECT_ROOT = pathlib.Path(os.environ.get("PROJECT_ROOT", pathlib.Path(__file__).resolve().parent.parent))
_STATS_API_KEY = os.environ.get("STATS_API_KEY", "")

# ---- Input limits ----
_MAX_STR = 512
_MAX_EVENT_DATA = 4096


def _clamp_str(val, max_len=_MAX_STR):
    """Truncate string inputs to prevent storage exhaustion."""
    if val is None:
        return None
    if not isinstance(val, str):
        return None
    return val[:max_len]


app = FastAPI(title="Agentic Engineering P2P — Analytics")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

@app.on_event("startup")
async def startup():
    await init_db()

@app.on_event("shutdown")
async def shutdown():
    await close_db()


# ---- API Routes ----

@app.post("/api/session")
async def create_session(request: Request):
    body = await request.json()
    session_id = str(uuid.uuid4())
    ip = request.client.host if request.client else "unknown"
    pool = await get_pool()
    async with pool.connection() as conn:
        await conn.execute(
            "INSERT INTO sessions (session_id, ip_address, user_agent, referrer, account_tag, industry_tag) VALUES (%s, %s, %s, %s, %s, %s)",
            (session_id, ip,
             _clamp_str(body.get("user_agent", ""), 1024),
             _clamp_str(body.get("referrer", ""), 1024),
             _clamp_str(body.get("account_tag")),
             _clamp_str(body.get("industry_tag")))
        )
    return {"session_id": session_id}


@app.post("/api/event")
async def track_event(request: Request):
    body = await request.json()
    session_id = _clamp_str(body.get("session_id"), 64)
    event_type = _clamp_str(body.get("event_type"), 64)
    if not session_id or not event_type:
        raise HTTPException(status_code=400, detail="session_id and event_type required")

    event_data_raw = body.get("event_data", {})
    event_data_str = json.dumps(event_data_raw) if isinstance(event_data_raw, dict) else "{}"
    if len(event_data_str) > _MAX_EVENT_DATA:
        event_data_str = "{}"

    event_id = str(uuid.uuid4())
    pool = await get_pool()
    async with pool.connection() as conn:
        await conn.execute(
            "INSERT INTO events (event_id, session_id, event_type, event_data) VALUES (%s, %s, %s, %s)",
            (event_id, session_id, event_type, event_data_str)
        )
    return {"status": "ok"}


@app.post("/api/engagement")
async def update_engagement(request: Request):
    body = await request.json()
    session_id = _clamp_str(body.get("session_id"), 64)
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")

    rating = body.get("rating")
    if rating is not None:
        rating = int(rating) if isinstance(rating, (int, float)) else None
        if rating is not None and not (1 <= rating <= 5):
            rating = None

    total_time = body.get("total_time_seconds", 0)
    if not isinstance(total_time, (int, float)) or total_time < 0:
        total_time = 0
    total_time = min(int(total_time), 86400)  # cap at 24h

    replay_count = body.get("replay_count", 0)
    if not isinstance(replay_count, (int, float)) or replay_count < 0:
        replay_count = 0
    replay_count = min(int(replay_count), 100)

    paths_raw = body.get("paths_completed", [])
    if not isinstance(paths_raw, list):
        paths_raw = []
    paths_completed = json.dumps(paths_raw[:10])

    pool = await get_pool()
    async with pool.connection() as conn:
        await conn.execute("""
            INSERT INTO engagement (session_id, total_time_seconds, paths_completed, replay_count, reached_reveal, clicked_cta, rating)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT(session_id) DO UPDATE SET
                total_time_seconds = excluded.total_time_seconds,
                paths_completed = excluded.paths_completed,
                replay_count = excluded.replay_count,
                reached_reveal = excluded.reached_reveal,
                clicked_cta = excluded.clicked_cta,
                rating = COALESCE(excluded.rating, engagement.rating),
                updated_at = now()
        """, (
            session_id,
            total_time,
            paths_completed,
            replay_count,
            bool(body.get("reached_reveal", False)),
            _clamp_str(body.get("clicked_cta"), 64),
            rating
        ))
    return {"status": "ok"}


@app.get("/api/stats")
async def get_stats(authorization: str = Header(default="")):
    if _STATS_API_KEY:
        token = authorization.replace("Bearer ", "").strip()
        if not hmac.compare_digest(token, _STATS_API_KEY):
            raise HTTPException(status_code=401, detail="Unauthorized")

    pool = await get_pool()
    async with pool.connection() as conn:
        cur = await conn.execute("SELECT COUNT(*) FROM sessions")
        total_sessions = (await cur.fetchone())[0]

        cur = await conn.execute("SELECT COUNT(*) FROM events")
        total_events = (await cur.fetchone())[0]

        cur = await conn.execute(
            "SELECT event_type, COUNT(*) as count FROM events GROUP BY event_type ORDER BY count DESC"
        )
        event_types = [{"event_type": r[0], "count": r[1]} for r in await cur.fetchall()]

        cur = await conn.execute(
            "SELECT session_id, started_at, account_tag, industry_tag FROM sessions ORDER BY started_at DESC LIMIT 10"
        )
        recent_sessions = [
            {"session_id": r[0], "started_at": r[1].isoformat() if r[1] else None, "account_tag": r[2], "industry_tag": r[3]}
            for r in await cur.fetchall()
        ]

        cur = await conn.execute("""
            SELECT COUNT(*) as total,
                   SUM(CASE WHEN reached_reveal THEN 1 ELSE 0 END) as reached_reveal,
                   AVG(total_time_seconds) as avg_time,
                   SUM(CASE WHEN clicked_cta IS NOT NULL THEN 1 ELSE 0 END) as clicked_cta
            FROM engagement
        """)
        row = await cur.fetchone()
        engagement = {
            "total": row[0], "reached_reveal": row[1],
            "avg_time": float(row[2]) if row[2] else None, "clicked_cta": row[3]
        }

        return {
            "total_sessions": total_sessions or 0,
            "total_events": total_events or 0,
            "event_types": event_types,
            "recent_sessions": recent_sessions,
            "engagement": engagement,
        }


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
