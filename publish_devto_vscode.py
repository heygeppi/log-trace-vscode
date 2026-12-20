#!/usr/bin/env python3
"""Publie l'article de lancement log-trace-vscode sur dev.to via l'API D-6."""

import json
import os
import re
import subprocess
import sys

# Charge la clé API dev.to depuis un fichier .env si présent (~/secrets/devto.env
# ou DEVTO_ENV_FILE). Le relais `publier` devrait fonctionner sans .env ; ce
# fichier est un secours pour l'usage manuel. Aucune valeur de secret n'est
# affichée.
ENV_FILE = os.environ.get("DEVTO_ENV_FILE") or os.path.expanduser("~/secrets/devto.env")


def load_devto_env():
    if not os.path.exists(ENV_FILE):
        return False
    with open(ENV_FILE, "r", encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, value = line.partition("=")
            if key.strip() == "DEVTO_API_KEY":
                os.environ["DEVTO_API_KEY"] = value.strip().strip('"').strip("'")
                return True
    return False


if os.environ.get("DEVTO_API_KEY") is None and not load_devto_env():
    print(f"⚠️  Clé dev.to non trouvée dans {ENV_FILE} — le relais `publier` peut suffire.")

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
