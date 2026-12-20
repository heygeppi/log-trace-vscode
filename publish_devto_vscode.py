#!/usr/bin/env python3
"""Publie l'article de lancement log-trace-vscode sur dev.to via l'API D-6."""

import json
import re
import subprocess
import sys
import os

ARTICLE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "article_launch_devto.md")

if not os.path.exists(ARTICLE_PATH):
    print(f"❌ Article non trouvé : {ARTICLE_PATH}")
    sys.exit(1)

with open(ARTICLE_PATH, "r", encoding="utf-8") as f:
    content = f.read()

# Extraire le title
title_match = re.search(r"^title:\s*(.+)$", content, re.MULTILINE)
title = title_match.group(1).strip() if title_match else "Log Trace - Merge Multi-File Logs in VS Code"

# Extraire les tags depuis le frontmatter (max 4 pour dev.to)
tags_match = re.search(r"^tags:\s*\[(.+)\]", content, re.MULTILINE)
all_tags = [t.strip().strip('"') for t in tags_match.group(1).split(",")] if tags_match else ["vscode", "extension", "logs", "debugging", "typescript"]
tags = all_tags[:4]  # dev.to limite à 4 tags
print(f"Tags détectés dans frontmatter ({len(tags)}): {tags}")

# Nettoyer le body_markdown : retirer le frontmatter YAML pour ne pas dupliquer les tags
# dev.to lit les tags depuis body_markdown YAML frontmatter OU le champ JSON tags.
# On retire le frontmatter du body pour éviter le doublon.
body_without_frontmatter = re.sub(r"^---\n.*?\n---\n", "", content, flags=re.DOTALL)
print(f"Body sans frontmatter: {len(body_without_frontmatter)} caractères (original: {len(content)})")

# Extraire canonical_url
canonical_match = re.search(r"^canonical_url:\s*\"(.+)\"", content, re.MULTILINE)
canonical_url = canonical_match.group(1).strip() if canonical_match else "https://github.com/heygeppi/log-trace-vscode"

payload = {
    "article": {
        "title": title,
        "body_markdown": body_without_frontmatter,
        "published": True,
        "tags": tags,
        "canonical_url": canonical_url,
    }
}

print("📤 Publication sur dev.to...")
result = subprocess.run(
    ["publier", "http", "POST", "https://dev.to/api/articles", "--json", "-"],
    input=json.dumps(payload),
    capture_output=True,
    text=True,
)

if result.returncode != 0:
    print("❌ Échec de publication :")
    print(result.stderr)
    sys.exit(1)

try:
    data = json.loads(result.stdout)
except json.JSONDecodeError:
    print("❌ Réponse non-JSON :")
    print(result.stdout)
    sys.exit(1)

# La réponse du relais encapsule la réponse dev.to dans "corps"
article_data = data.get("corps", data)
article_id = article_data.get("id")
url = article_data.get("url")

if article_id:
    print(f"✅ Article publié ! ID: {article_id}")
    print(f"🔗 URL: {url}")
else:
    print("❌ Échec de publication :")
    print(json.dumps(data, indent=2))
    sys.exit(1)
