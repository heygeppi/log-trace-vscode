# Résultat des tests — 2026-12-16T14:48:21.484Z

Node v26.12.1 — 16/16 tests passés

- PASS — A1 tous fichiers lus (11 lignes) (obtenu 11 attendu 11)
- PASS — A2 .gz décompressé
- PASS — A3 lignes vides ignorées
- PASS — A4 source = nom de fichier
- PASS — B1 tri chronologique (instants UTC croissants) (["2026-12-16T10:00:01+00:00","2026-12-16T10:00:02+00:00","2026-12-16T10:00:03+00:00","2026-12-16T10:00:04+00:00","2026-12-16T10:00:05+00:00","2026-12-16T10:00:06+00:00","2026-12-16T10:00:07+00:00","2026-12-16T10:00:08+00:00","2026-12-16T10:00:09+00:00"])
- PASS — B2 non horodaté en dernier
- PASS — C1 filtre req-abc123 = 8 lignes (obtenu 8 attendu 8)
- PASS — C2 toutes les lignes filtrées contiennent le motif
- PASS — C3 filtre sans résultat → 0 (obtenu 0)
- PASS — D1 format timestamp ISO+offset (["2026-12-16T10:00:01+00:00","2026-12-16T10:00:02+00:00","2026-12-16T10:00:03+00:00","2026-12-16T10:00:04+00:00","2026-12-16T10:00:05+00:00","2026-12-16T10:00:06+00:00","2026-12-16T10:00:07+00:00","2026-12-16T10:00:08+00:00","2026-12-16T10:00:09+00:00"])
- PASS — E1 Europe/Paris → offset +01:00 (2026-12-16T11:00:01+01:00)
- PASS — E2 même instant quel que soit le fuseau d'affichage
- PASS — F1 fichier manquant ignoré (obtenu 3)
- PASS — F2 .gz corrompu ignoré (obtenu 3)
- PASS — G1 CRLF nettoyé ({"source":"crlf.log","timestamp":"2026-12-16T10:00:07+00:00","line":"2026-12-16T10:00:07.000Z [INFO] crlf line"})
- PASS — G2 syslog horodaté (pas ???) ({"source":"syslog.log","timestamp":"2026-12-16T10:00:08+00:00","line":"Dec 16 10:00:08 host app[42]: req-abc123 syslog line"})
