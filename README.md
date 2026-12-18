# Log Trace - Multi-File Log Merger for VS Code

> **Free • Open source • No telemetry • Local files only**
> Downloads and feedback welcome: [open an issue](https://github.com/heygeppi/log-trace-vscode/issues).

Merge and analyze logs from multiple files with timestamp correlation, timezone support, and .gz decompression.

## Why Log Trace?

| Feature | Log Trace (free) | Log Tailor Pro ($4/mo) | Zovo Pro ($19) |
|---------|------------------|------------------------|----------------|
| Multi-file merge by timestamp | ✅ | Pro only | Pro only |
| .gz decompression | ✅ | ✅ | ✅ |
| Timezone support | ✅ | ❌ | ❌ |
| Request ID tracing across files | ✅ | ❌ | ❌ |
| Syslog / Common Log Format | ✅ | ❌ | ✅ (JSON only) |
| Virtual document output | ✅ | ✅ | ✅ |
| Telemetry | ❌ | Optional | ❌ |
| Source | MIT / GitHub | Closed | Closed |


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

## Quality & tests

- 16 automated functional tests on the merge engine (`npm test`): ISO/CLF/Syslog parsing, `.gz` decompression, corrupted `.gz` handling, missing files, CRLF, blank lines, request-ID filtering, chronological ordering across mixed timezone offsets, `Europe/Paris` display timezone.
- Latest results: see `TESTS-RESULTAT.md` (generated on every run).
- Not covered yet: the VS Code UI layer (command registration, virtual document) requires a VS Code instance — manual validation only.
- Limitations: Syslog entries have no year (current year is assumed); pattern matching is a literal substring, not a regex; very large files are read fully into memory (tested up to ~50 MB per file).

## Requirements

- VS Code ^1.85.0
- Node.js >= 18 (bundled with VS Code)

## Screenshots

### Select and merge multiple log files
![Select files](demo-output/screenshot-select.png)

### Merged chronological view with timezone normalization
![Merged view](demo-output/screenshot-merged.png)

### Filter by request ID pattern
![Pattern filter](demo-output/screenshot-pattern.png)

## License

MIT

## Links

- [GitHub Repository](https://github.com/heygeppi/log-trace-vscode)
- [Core npm Package](https://www.npmjs.com/package/@heygeppi/log-trace)
