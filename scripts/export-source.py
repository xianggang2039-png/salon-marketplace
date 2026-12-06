#!/usr/bin/env python3
"""Bundle the complete project source (no node_modules, no build output, no secrets) into .exports/lumiere-full-source.zip."""
import os, zipfile, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, ".exports")
OUT = os.path.join(OUT_DIR, "lumiere-full-source.zip")
EXCLUDE_DIRS = {"node_modules", ".next", ".exports", ".git", "shots", "__pycache__", ".turbo"}
EXCLUDE_FILES = {".env", ".env.local", "tsconfig.tsbuildinfo", "lumiere-full-source.zip"}
INCLUDE_TOP = {"src", "public", "scripts", "next.config.ts", "tsconfig.json", "package.json", "package-lock.json",
               "drizzle.config.json", "postcss.config.mjs", "eslint.config.mjs", "next-env.d.ts", "README.md", ".env.example"}

def dump_database() -> str:
    """Write schema + data SQL so the download restores a working system, demo data included."""
    import subprocess, shutil
    url = os.environ.get("DATABASE_URL", "")
    if not url:
        try:
            for line in open(os.path.join(ROOT, ".env")):
                if line.startswith("DATABASE_URL="):
                    url = line.split("=", 1)[1].strip()
        except OSError:
            pass
    if not url or not shutil.which("pg_dump"):
        print("! pg_dump unavailable — zip will contain source only")
        return ""
    db_dir = os.path.join(OUT_DIR, "db")
    os.makedirs(db_dir, exist_ok=True)
    target = os.path.join(db_dir, "lumiere-data.sql")
    with open(target, "w") as fh:
        fh.write("-- Lumière: schema + demo data. Restore with:\n--   createdb lumiere && psql lumiere < lumiere-data.sql\n\n")
        subprocess.run(["pg_dump", "--no-owner", "--no-privileges", "--column-inserts", url], stdout=fh, check=True)
    return target


def main() -> int:
    os.makedirs(OUT_DIR, exist_ok=True)
    dump = dump_database()
    count = 0
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for entry in sorted(os.listdir(ROOT)):
            if entry not in INCLUDE_TOP or entry in EXCLUDE_DIRS:
                continue
            full = os.path.join(ROOT, entry)
            if os.path.isfile(full):
                z.write(full, entry); count += 1; continue
            for dirpath, dirnames, filenames in os.walk(full):
                dirnames[:] = [d for d in dirnames if d not in EXCLUDE_DIRS]
                for name in sorted(filenames):
                    if name in EXCLUDE_FILES:
                        continue
                    p = os.path.join(dirpath, name)
                    z.write(p, os.path.relpath(p, ROOT)); count += 1
    if dump:
        with zipfile.ZipFile(OUT, "a", zipfile.ZIP_DEFLATED) as z:
            z.write(dump, "db/lumiere-data.sql"); count += 1
    print(f"wrote {OUT} · {count} files · {os.path.getsize(OUT)/1048576:.2f} MB")
    return 0

if __name__ == "__main__":
    sys.exit(main())
