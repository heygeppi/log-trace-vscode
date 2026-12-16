# Log Trace - Multi-File Log Merger for VS Code

> ⚠️ **Version pré-release (v0.1.0-alpha)** — pas encore validée en production.
> Aucune télémétrie, aucune donnée envoyée hors de ta machine.
> Téléchargements et retours bienvenus : [ouvrir une issue](https://github.com/heygeppi/log-trace-vscode/issues).

Merge and analyze logs from multiple files with timestamp correlation, timezone support, and .gz decompression.

## Features

- **Merge multiple log files** into a single chronological view
- **Trace request IDs** across files with pattern filtering
- **Timezone support** — normalize timestamps to your preferred timezone
- **.gz support** — read compressed log files directly
- **Multiple formats** — ISO 8601, Common Log Format (nginx), Syslog
- **Virtual document output** — results open in a read-only editor tab

## Commands

| Command | Description |
|---------|-------------|
| `Log Trace: Merge Selected Files` | Merge selected files from Explorer (right-click) |
| `Log Trace: Merge Files with Pattern...` | Merge and filter by request ID/pattern |
| `Log Trace: Trace Request ID...` | Full wizard: pattern → file selection → merged output |

## Usage

1. **From Explorer**: Select one or more log files → Right-click → `Log Trace: Merge Selected Files`
2. **With pattern**: Right-click → `Log Trace: Merge Files with Pattern...` → Enter request ID
3. **Full wizard**: Command Palette (`Ctrl+Shift+P`) → `Log Trace: Trace Request ID...`

## Settings

```json
{
  "logTrace.defaultTimezone": "UTC"
}
```

## Supported Log Formats

- **ISO 8601**: `2026-12-11T15:19:00.000Z`
- **Common Log Format**: `11/Dec/2026:15:19:00 +0000`
- **Syslog**: `Dec 11 15:19:00`
- **Compressed**: `.gz` files decompressed automatically

## Requirements

- VS Code ^1.85.0
- Node.js >= 18 (bundled with VS Code)

## License

MIT

## Links

- [GitHub Repository](https://github.com/heygeppi/log-trace-vscode)
- [Core npm Package](https://www.npmjs.com/package/@heygeppi/log-trace)
