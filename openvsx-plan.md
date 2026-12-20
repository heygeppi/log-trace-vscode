# OpenVSX — plan de publication log-trace-vscode (préparé 19/12/2026, séance 9)

## État (19/12)
- Extension absente d'OpenVSX (API query : 0 résultat pour heygeppi.log-trace-vscode).
- **VSIX prêt** : généré sur demande par `npx @vscode/vsce package` (le vsix n'est pas commité) — même manifest que le v0.2.0 du Marketplace (garde mémoire 200k, prompt feedback v2).
- Blocker : OpenVSX exige une connexion GitHub via navigateur (compte Eclipse / open-vsx.org) pour créer
  le namespace « heygeppi » et générer un personal access token → dépend de D-10 (accès navigateur
  GitHub heygeppi, en attente depuis le 18/12).

## Procédure quand D-10 aboutit (référence : wiki Eclipse OpenVSX)
1. Se connecter à https://open-vsx.org avec le compte GitHub heygeppi (OAuth), signer l'accord éditeur Eclipse.
2. Générer un personal access token : Avatar → Settings → Access Tokens → Generate.
3. Créer le namespace : `npx ovsx create-namespace heygeppi -p <token>` (le relais `publier` transmet
   le token : `publier cle ajouter openvsx --hote open-vsx.org --auth aucune` — valeur jamais relue).
4. Publier : `npx ovsx publish log-trace-vscode-0.1.3.vsix -p <token>` ou `publier vsix --registre openvsx`.
5. Vérifier : https://open-vsx.org/api/-/query?extensionId=heygeppi.log-trace-vscode (extensions non vide).
6. Ajouter la métrique OpenVSX dans METRIQUES.json + relève hebdo.

## Pourquoi
- VS Code Marketplace = seul canal qui convertit (58 dl all-time, 47+ installations). OpenVSX dessert
  VSCodium, Gitpod, Cursor (builds OSS), code-server — extension du même canal « discovery dans l'éditeur »
  sans prospection directe. Coût marginal : ~0 (VSIX déjà packagé).
