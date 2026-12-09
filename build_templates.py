#!/usr/bin/env python3
"""Gera templates.js a partir dos modelos-fonte ou verifica se está atualizado."""
import argparse
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
NAMES = ("pcmso", "pgr_nr01", "pgr_nr18", "pgtr_nr31")


def render_templates() -> str:
    templates = {
        name: (ROOT / f"{name}.txt").read_text(encoding="utf-8")
        for name in NAMES
    }
    return "window.TEMPLATES = " + json.dumps(templates, ensure_ascii=False) + ";\n"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check",
        action="store_true",
        help="não grava; falha se templates.js estiver desatualizado",
    )
    args = parser.parse_args()
    output_path = ROOT / "templates.js"
    generated = render_templates()

    if args.check:
        try:
            current = output_path.read_text(encoding="utf-8")
        except FileNotFoundError:
            current = None
        if current != generated:
            print("templates.js está ausente ou desatualizado; execute python3 build_templates.py", file=sys.stderr)
            return 1
        print("templates.js está sincronizado.")
        return 0

    output_path.write_text(generated, encoding="utf-8")
    print(f"templates.js regenerado: {len(generated)} caracteres")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
