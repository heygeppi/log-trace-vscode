#!/usr/bin/env bash
# Publie l'article de lancement sur dev.to via l'API D-6
# Usage : ./publish_devto_vscode.sh

set -euo pipefail

# Charger la clé API dev.to (chemin configurable, défaut ~/secrets/devto.env)
ENV_FILE="${DEVTO_ENV_FILE:-$HOME/secrets/devto.env}"
if [ -f "$ENV_FILE" ]; then
    set -a; . "$ENV_FILE"; set +a
else
    echo "❌ Fichier .env introuvable : $ENV_FILE"
    echo "   (définir DEVTO_ENV_FILE ou créer ~/secrets/devto.env)"
    exit 1
fi

ARTICLE_PATH="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/article_launch_devto.md"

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
RESPONSE=$(curl -s -X POST "https://dev.to/api/articles" \
  -H "api-key: $DEVTO_API_KEY" \
  -H "Content-Type: application/json" \
  -d "$PAYLOAD")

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
