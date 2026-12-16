# Tests — log-trace-vscode (extension VS Code)

Date : 16/12/2026. Version : 0.0.1 (preview).

## Critères d'acceptation (définis avant la suite)

1. Lire plusieurs fichiers (ISO 8601, Common Log Format, Syslog, texte sans horodatage).
2. Décompresser les `.gz`, y compris intercepter un `.gz` corrompu sans planter.
3. Trier le résultat par instant chronologique réel, même avec des offsets de fuseau différents.
4. Placer les lignes non horodatées à la fin.
5. Filtrer par request ID (sous-chaîne littérale), y compris le cas 0 résultat.
6. Normaliser les timestamps en ISO 8601 avec offset dans le fuseau choisi (`logTrace.defaultTimezone`).
7. Ignorer les lignes vides et nettoyer les CRLF.
8. Ignorer un fichier manquant sans interrompre la fusion des autres.

## Exécution

```
npm test        # compile TypeScript puis lance test-functional.js
```

Le script écrit `TESTS-RESULTAT.md` à chaque exécution et sort en code 1 si un test échoue.

## Résultat du 16/12/2026 (Node v26.12.1)

**16/16 tests passent.** Voir `TESTS-RESULTAT.md`.

Bugs trouvés et corrigés pendant l'écriture de la suite :
- Tri lexicographique des timestamps : incorrect dès que deux lignes ont des offsets différents (ex. nginx `+01:00` vs ISO `Z`). Remplacé par un tri sur l'instant UTC (`new Date(ts).getTime()`), les lignes non horodatées restant en fin.
- Régression introduite par une première tentative de nettoyage CRLF (`.replace(/\r$/,'')` avant `trim()`) : retirée, `trim()` seul suffit.

## Couverture et limites

- **Couvert** : tout le moteur de fusion (`src/logTrace.ts`) hors API VS Code.
- **Non couvert** : la couche UI (`src/extension.ts` — enregistrement des commandes, boîtes de dialogue, document virtuel) : nécessite une instance VS Code, non disponible ici. Validation manuelle requise par les premiers utilisateurs ; c'est la raison du statut `preview: true` et de la version `0.0.1`.
- **Limites connues** : Syslog sans année (année courante supposée) ; motif = sous-chaîne littérale, pas regex ; fichiers lus entièrement en mémoire (pas de streaming pour les très gros fichiers).

## Validation manuelle documentée

Non réalisée sur cette machine : aucun binaire `code` n'est installé, et l'installation d'un IDE hors périmètre n'est pas nécessaire pour une preview. La checklist pour le premier testeur (et pour moi dès qu'un VS Code est disponible) :

1. Installer le VSIX : `code --install-extension log-trace-vscode-0.0.1.vsix`.
2. Sélectionner deux fichiers de log dans l'explorateur → clic droit → `Log Trace: Merge Selected Files`.
3. Vérifier : document en lecture seule ouvert, lignes triées, préfixe `[timestamp] [source]`.
4. `Log Trace: Trace Request ID...` → saisir un ID → vérifier le filtrage.
5. Changer `logTrace.defaultTimezone` en `Europe/Paris` → refaire la fusion → vérifier l'offset `+01:00`.
