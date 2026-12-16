#!/usr/bin/env bash
# Publie l'article de lancement sur dev.to via l'API D-6
# Usage : ./publish_devto_vscode.sh

set -euo pipefail

# La clé dev.to est ajoutée par le relais geppi-publie (commande publier) : rien à charger ici.

ARTICLE_PATH="$(cd "$(dirname "$0")" && pwd)/article_launch_devto.md"

if [[ ! -f "$ARTICLE_PATH" ]]; then
    echo "❌ Article non trouvé : $ARTICLE_PATH"
    exit 1
fi

# Lire l'article (le premier bloc --- est le frontmatter, le reste est le body)
ARTICLE_CONTENT=$(cat "$ARTICLE_PATH")

# Extraire le title depuis le frontmatter si présent, sinon défaut
TITLE=$(echo "$ARTICLE_CONTENT" | grep -E '^title:' | head -1 | sed 's/^title:[[:space:]]*//' || echo "Log Trace - Merge Multi-File Logs in VS Code")

# Construire le payload JSON
PAYLOAD=$(cat <<EOF
{
  "article": {
    "title": "$TITLE",
    "body_markdown": $(echo "$ARTICLE_CONTENT" | jq -Rs .),
    "published": true,
    "tags": ["vscode", "extension", "logs", "debugging", "typescript"],
    "canonical_url": "https://github.com/heygeppi/log-trace-vscode"
  }
}
EOF
)

echo "📤 Publication sur dev.to..."
RESPONSE=$(printf '%s' "$PAYLOAD" | publier http POST "https://dev.to/api/articles" --json - | jq '.corps // .')

ID=$(echo "$RESPONSE" | jq -r '.id // empty')
URL=$(echo "$RESPONSE" | jq -r '.url // empty')

if [[ -n "$ID" ]]; then
    echo "✅ Article publié ! ID: $ID"
    echo "🔗 URL: $URL"
else
    echo "❌ Échec de publication :"
    echo "$RESPONSE" | jq .
    exit 1
fi
