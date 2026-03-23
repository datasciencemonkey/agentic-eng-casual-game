"""Modal deployment for Agentic Engineering P2P."""

from pathlib import Path
import modal

_LOCAL_ROOT = Path(__file__).parent

image = (
    modal.Image.debian_slim(python_version="3.12")
    .pip_install(
        "fastapi[standard]",
        "psycopg[binary]",
        "psycopg-pool",
        "python-dotenv",
    )
    .env({"PROJECT_ROOT": "/app"})
    .add_local_dir(_LOCAL_ROOT / "backend", remote_path="/app/backend")
    .add_local_dir(_LOCAL_ROOT / "css", remote_path="/app/css")
    .add_local_dir(_LOCAL_ROOT / "js", remote_path="/app/js")
    .add_local_dir(_LOCAL_ROOT / "audio", remote_path="/app/audio")
    .add_local_dir(_LOCAL_ROOT / "data", remote_path="/app/data")
    .add_local_file(_LOCAL_ROOT / "index.html", remote_path="/app/index.html")
)

app = modal.App("agentic-p2p", image=image)


@app.function(secrets=[modal.Secret.from_name("lakebase-analytics")])
@modal.asgi_app()
def web():
    import sys
    sys.path.insert(0, "/app/backend")
    from app import app as fastapi_app
    return fastapi_app
