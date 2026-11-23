"""Deterministic source/submission archives, using Python's standard library.

Only the project's source/documentation directories and explicit root files enter
an archive. Generated archives never enter another archive; no Git data, caches,
credentials, local paths or build-environment files are collected.
"""
from pathlib import Path
import sys
import zipfile

ROOT = Path(__file__).resolve().parent.parent
PREFIX = "frechet-geometry-explorer/"
EXTENSIONS = {".js", ".mjs", ".py", ".css", ".html", ".md", ".json", ".csv", ".bib"}
ROOT_FILES = ["README.md", "package.json", ".gitignore", "bibliography.bib", "LICENSE"]


def sources():
    paths = []
    for directory in ("src", "scripts", "docs", "experiments"):
        for path in sorted((ROOT / directory).rglob("*")):
            relative = path.relative_to(ROOT)
            if (path.is_file() and not path.is_symlink()
                    and path.suffix in EXTENSIONS
                    and not any(part.startswith(".") or part == "__pycache__" for part in relative.parts)):
                paths.append(path)
    paths.extend(ROOT / name for name in ROOT_FILES)
    return sorted(paths, key=lambda p: p.relative_to(ROOT).as_posix())


def write_entry(archive, path, name):
    info = zipfile.ZipInfo(PREFIX + name, (1980, 1, 1, 0, 0, 0))
    info.compress_type = zipfile.ZIP_DEFLATED
    info.external_attr = 0o100644 << 16
    archive.writestr(info, path.read_bytes())


def main():
    mode = sys.argv[1] if len(sys.argv) == 2 else ""
    if mode not in ("source", "submission"):
        raise SystemExit("Usage: python3 scripts/package.py source|submission")
    name = "source" if mode == "source" else "final-submission"
    target = ROOT / "dist" / f"frechet-geometry-explorer-{name}.zip"
    target.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(target, "w") as archive:
        for path in sources():
            write_entry(archive, path, path.relative_to(ROOT).as_posix())
        if mode == "submission":
            write_entry(archive, ROOT / "dist/index.html", "index.html")
    print(f"Created {target.name} ({target.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
