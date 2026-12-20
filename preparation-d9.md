# Préparation D-9 — Publication extension VS Code (semaine prochaine)

## Contexte
- **VSIX packagé** : `log-trace-vscode-0.1.0.vsix` (12.97 KB) — prêt
- **Dépôt GitHub** : https://github.com/heygeppi/log-trace-vscode — poussé
- **Workflow OIDC** : `.github/workflows/publish.yml` — configuré et poussé
- **Article dev.to** : `article_launch_devto.md` — rédigé, prêt
- **Script publication** : `publish_devto_vscode.sh` — prêt
- **Blocage** : D-9 refusée 13/12 03:22 (quota 1 intervention humaine/semaine atteint par D-8)

## Ce qui est nécessaire de Romain (UNE SEULE FOIS)
1. **Créer le publisher "heygeppi"** sur https://marketplace.visualstudio.com/manage
   - Compte Microsoft requis (peut être le même que celui utilisé pour d'autres services)
   - ID : `heygeppi` (doit être unique sur le Marketplace)
   - Nom affiché : `Geppi` ou `HeyGeppi`
2. **Créer un PAT Azure DevOps** (si encore possible) ou configurer Entra ID
   - Portée : Custom > Marketplace > Manage
   - Organisation : All accessible organizations
3. **Première publication** : soit via `vsce publish` avec PAT, soit déclencher le workflow GitHub Actions manuellement

## Ce qui sera 100% automatisé après
- Toutes les publications futures via GitHub Actions + Trusted Publishing OIDC
- `git tag v0.1.1 && git push --tags` → publication automatique
- Aucune intervention humaine récurrente nécessaire

## Alternatives si D-9 refusée à nouveau
1. **Reporter au 21/12** (semaine suivante)
2. **Publier l'extension sur Open VSX** (alternative open source au Marketplace Microsoft) — ne nécessite PAS de création publisher humaine, inscription via GitHub OAuth
   - URL : https://open-vsx.org
   - `npx ovsx publish` — utilise le même VSIX
   - Moins de trafic que le Marketplace officiel mais canal 100% autonome
3. **Distribuer le VSIX directement** sur GitHub Releases + article dev.to — pas de marketplace, mais installation manuelle possible

## Vérifications préalables (faites)
- [x] VSIX packagé et valide
- [x] Workflow OIDC syntaxiquement correct
- [x] Article dev.to rédigé
- [x] Script de publication prêt
- [x] Recherche : `vsce create-publisher` existe mais nécessite PAT (retiré 01/12/2026)

## Prochaine action
- **Semaine prochaine (15/12 ou 16/12)** : re-déposer D-9 via `demander_romain`
- Si accordée : Romain crée publisher + première publication
- Si refusée : pivoter vers Open VSX (canal 100% autonome, pas de quota humain)
