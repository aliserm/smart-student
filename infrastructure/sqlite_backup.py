import os
import shutil
import sqlite3
import sys
import time

from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path


DB_PATH = Path(
    os.getenv("DB_PATH", "/data/smart_student.db")
)

BACKUP_DIR = Path(
    os.getenv("BACKUP_DIR", "/backups")
)

INTERVAL = max(
    60,
    int(os.getenv("BACKUP_INTERVAL_SECONDS", "3600")),
)

KEEP_BACKUPS = max(
    1,
    int(os.getenv("KEEP_BACKUPS", "24")),
)

LATEST = BACKUP_DIR / "latest.db"


def create_backup():
    if not DB_PATH.is_file():
        raise FileNotFoundError("Main SQLite database not found")

    BACKUP_DIR.mkdir(parents=True, exist_ok=True)

    stamp = datetime.now(timezone.utc).strftime(
        "%Y%m%d_%H%M%S_%f"
    )

    snapshot = BACKUP_DIR / f"snapshot_{stamp}.db"
    temporary = BACKUP_DIR / f".snapshot_{stamp}.tmp"
    latest_temporary = BACKUP_DIR / f".latest_{stamp}.tmp"

    source_uri = DB_PATH.resolve().as_uri() + "?mode=ro"

    try:
        with closing(
            sqlite3.connect(
                source_uri,
                uri=True,
                timeout=30,
            )
        ) as source:
            with closing(
                sqlite3.connect(
                    str(temporary),
                    timeout=30,
                )
            ) as target:
                source.backup(
                    target,
                    pages=128,
                    sleep=0.1,
                )

                check = target.execute(
                    "PRAGMA quick_check"
                ).fetchone()[0]

                if check != "ok":
                    raise RuntimeError(
                        "SQLite backup integrity check failed"
                    )

        # Дайын көшірме ғана жарияланады.
        os.replace(temporary, snapshot)

        shutil.copyfile(snapshot, latest_temporary)
        os.replace(latest_temporary, LATEST)

        snapshots = sorted(
            BACKUP_DIR.glob("snapshot_*.db"),
            reverse=True,
        )

        for old_snapshot in snapshots[KEEP_BACKUPS:]:
            old_snapshot.unlink()

        print(
            f"Backup created: {snapshot.name}",
            flush=True,
        )

    finally:
        temporary.unlink(missing_ok=True)
        latest_temporary.unlink(missing_ok=True)


def healthcheck():
    try:
        age = time.time() - LATEST.stat().st_mtime

        healthy = (
            LATEST.stat().st_size > 0
            and age <= INTERVAL * 2 + 60
        )

    except OSError:
        healthy = False

    raise SystemExit(0 if healthy else 1)


def main():
    if "--healthcheck" in sys.argv:
        healthcheck()

    if "--once" in sys.argv:
        create_backup()
        return

    while True:
        try:
            create_backup()
            time.sleep(INTERVAL)

        except Exception as error:
            print(
                f"Backup failed: {type(error).__name__}: {error}",
                flush=True,
            )
            time.sleep(30)


if __name__ == "__main__":
    main()