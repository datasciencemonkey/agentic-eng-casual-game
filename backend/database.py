import os
from psycopg_pool import AsyncConnectionPool

# Load .env if python-dotenv is available
try:
    from dotenv import load_dotenv
    load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"))
except ImportError:
    pass

DATABASE_URL = os.environ.get("DATABASE_URL")

_pool: AsyncConnectionPool | None = None


async def init_db():
    """Create the connection pool and ensure tables exist."""
    global _pool
    _pool = AsyncConnectionPool(DATABASE_URL, min_size=2, max_size=10, open=False)
    await _pool.open()

    async with _pool.connection() as conn:
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                session_id TEXT PRIMARY KEY,
                started_at TIMESTAMPTZ DEFAULT now(),
                ip_address TEXT,
                user_agent TEXT,
                referrer TEXT,
                account_tag TEXT,
                industry_tag TEXT
            )
        """)
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS events (
                event_id TEXT PRIMARY KEY,
                session_id TEXT REFERENCES sessions(session_id),
                event_type TEXT NOT NULL,
                event_data JSONB,
                created_at TIMESTAMPTZ DEFAULT now()
            )
        """)
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS engagement (
                session_id TEXT PRIMARY KEY REFERENCES sessions(session_id),
                total_time_seconds INTEGER,
                paths_completed JSONB,
                replay_count INTEGER DEFAULT 0,
                reached_reveal BOOLEAN DEFAULT false,
                clicked_cta TEXT,
                rating INTEGER,
                updated_at TIMESTAMPTZ DEFAULT now()
            )
        """)
        await conn.execute("CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id)")
        await conn.execute("CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type)")
        await conn.execute("CREATE INDEX IF NOT EXISTS idx_sessions_account ON sessions(account_tag)")


async def get_pool() -> AsyncConnectionPool:
    """Return the connection pool."""
    if _pool is None:
        await init_db()
    return _pool


async def close_db():
    """Close the connection pool."""
    global _pool
    if _pool:
        await _pool.close()
        _pool = None
