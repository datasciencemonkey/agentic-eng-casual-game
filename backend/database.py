import aiosqlite
import os

_PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.environ.get("DB_PATH", os.path.join(_PROJECT_ROOT, "data", "analytics.db"))

async def init_db():
    """Create tables if they don't exist."""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                session_id TEXT PRIMARY KEY,
                started_at TEXT DEFAULT (datetime('now')),
                ip_address TEXT,
                user_agent TEXT,
                referrer TEXT,
                account_tag TEXT,
                industry_tag TEXT
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS events (
                event_id TEXT PRIMARY KEY,
                session_id TEXT REFERENCES sessions(session_id),
                event_type TEXT NOT NULL,
                event_data TEXT,
                created_at TEXT DEFAULT (datetime('now'))
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS engagement (
                session_id TEXT PRIMARY KEY REFERENCES sessions(session_id),
                total_time_seconds INTEGER,
                paths_completed TEXT,
                replay_count INTEGER DEFAULT 0,
                reached_reveal INTEGER DEFAULT 0,
                clicked_cta TEXT,
                updated_at TEXT DEFAULT (datetime('now'))
            )
        """)
        await db.execute("CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id)")
        await db.execute("CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type)")
        await db.execute("CREATE INDEX IF NOT EXISTS idx_sessions_account ON sessions(account_tag)")
        await db.commit()

async def get_db():
    """Get a database connection."""
    return await aiosqlite.connect(DB_PATH)
