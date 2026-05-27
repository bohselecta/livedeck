#!/usr/bin/env python3
from pathlib import Path
import sys
import re

ROOT = Path(__file__).resolve().parents[1]

REQUIRED_FILES = [
    "README.md",
    "CURSOR_BUILD_LAUNCHER.md",
    "AGENTS.md",
    ".cursorrules",
    ".cursor/rules/live-comment-desk.mdc",
    ".cursor/skills/live-comment-desk/SKILL.md",
    "docs/PRODUCT_SPEC.md",
    "docs/OPERATOR_UX_SPEC.md",
    "docs/DESIGN_SYSTEM.md",
    "docs/ARCHITECTURE.md",
    "docs/DESKTOP_DISTRIBUTION.md",
    "docs/PERSISTENCE_SPEC.md",
    "docs/INGESTION_SPEC.md",
    "docs/BATCH_SNAPSHOT_SPEC.md",
    "docs/SECURITY_SPEC.md",
    "docs/ACCEPTANCE_CRITERIA.md",
    "docs/TEST_PLAN.md",
    "docs/QA_MATRIX.md",
    "seed/demo-comments.csv",
]

REQUIRED_DOC_PHRASES = {
    "README.md": ["No visible `localhost`", "Manual Mode", "Demo Mode"],
    "docs/BATCH_SNAPSHOT_SPEC.md": ["cutoffTime", "After a batch becomes active, new comments must not alter that batch"],
    "docs/DESKTOP_DISTRIBUTION.md": ["dmg", "NSIS", "AppImage"],
    "docs/SECURITY_SPEC.md": ["nodeIntegration: false", "contextIsolation: true"],
    "docs/PERSISTENCE_SPEC.md": ["app.getPath(\"userData\")", "JSONL"],
}

def fail(msg):
    print(f"❌ {msg}")
    sys.exit(1)

def main():
    missing = [f for f in REQUIRED_FILES if not (ROOT / f).exists()]
    if missing:
        fail("Missing required files:\n" + "\n".join(missing))

    for rel, phrases in REQUIRED_DOC_PHRASES.items():
        text = (ROOT / rel).read_text(encoding="utf-8")
        for phrase in phrases:
            if phrase not in text:
                fail(f"{rel} missing required phrase: {phrase}")

    # Optional implementation checks if package.json exists.
    pkg = ROOT / "package.json"
    if pkg.exists():
        text = pkg.read_text(encoding="utf-8")
        for script in ["dev", "build:web", "desktop:pack", "test", "verify"]:
            if f'"{script}"' not in text:
                fail(f"package.json missing script: {script}")

    impl_files = [
        "package.json",
        "lib/store/data-store.ts",
        "lib/batch/snapshot.ts",
        "electron/main.ts",
        "app/welcome/page.tsx",
    ]
    missing_impl = [f for f in impl_files if not (ROOT / f).exists()]
    if missing_impl:
        fail("Missing implementation files:\n" + "\n".join(missing_impl))

    print("✅ LIVE Comment Desk v4 spec verification passed.")

if __name__ == "__main__":
    main()
