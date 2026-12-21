# Log Trace — Multi-File Log Merger for VS Code

Merge, filter and analyze logs from **many files at once** — across timezones, compressed or plain — with a single right-click. Free, open source, no telemetry, no account, no cloud.

## Why Log Trace?

Debugging across servers usually means opening `laravel.log`, `nginx.log`, `apache.log` in separate tabs, searching each one manually, and mentally aligning timestamps that were written in different timezones. Log Trace replaces that with one command:

- **Merge multiple log files** into a single chronological, read-only virtual document — free (competing tools charge $4-19/mo for the same feature)
- **Trace a request ID across files** with a guided wizard: pattern → file selection → merged output
- **Timezone normalization** — `Europe/Paris`, `UTC`, `America/New_York`… timestamps from UTC and local-time servers line up correctly
- **`.gz` support** — rotated, compressed logs read directly; no `gunzip` step, no temp files, 200k-line in-memory guard per file
- **Formats auto-detected** — ISO 8601, Common Log Format (nginx/Apache), Syslog
- **Zero dependencies at runtime** — pure Node.js stdlib, bundles a 10 Ko vsix

| | Log Trace (this) | Log Tailor Pro | Zovo Pro |
|---|---|---|---|
| Multi-file merge | ✅ free | ❌ $4/mo | ❌ $19 |
| Timezone normalization | ✅ | partial | ✅ |
| `.gz` rotated logs | ✅ | ✅ | ❌ |
| Request-ID wizard | ✅ | ❌ | ❌ |
| Telemetry / account | none | — | — |

## Commands

| Command | Description |
|---------|-------------|
| `Log Trace: Merge Selected Files` | Merge selected files from Explorer (right-click) |
| `Log Trace: Merge Files with Pattern...` | Merge and filter by request ID/pattern |
| `Log Trace: Trace Request ID...` | Full wizard: pattern → file selection → merged output |

## Usage

1. **From Explorer**: select one or more log files (`.log`, `.gz`, …) → right-click → `Log Trace: Merge Selected Files`
2. **With a pattern**: right-click → `Log Trace: Merge Files with Pattern...` → enter a request ID or regex
3. **Full wizard**: Command Palette (`Ctrl+Shift+P`) → `Log Trace: Trace Request ID...`

The result opens in a read-only virtual tab — the original files are never modified.

## Settings

```json
{
  "logTrace.defaultTimezone": "UTC"
}
```

Accepted values: `UTC` or any IANA zone (`Europe/Paris`, `America/New_York`, …).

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
