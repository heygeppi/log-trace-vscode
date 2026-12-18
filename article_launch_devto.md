---
title: "Log Trace - Merge Multi-File Logs in VS Code (Free & Open Source)"
published: true
tags: ["vscode", "extension", "logs", "debugging", "typescript", "free", "open-source"]
canonical_url: "https://github.com/heygeppi/log-trace-vscode"
---

Debugging production issues across multiple servers is painful. You SSH into machines, grep through `laravel.log`, `nginx`, `apache`, align timestamps across timezones, handle `.gz` rotations, and try to reconstruct what happened to a single request ID.

**Log Trace for VS Code** brings that workflow into your editor.

## What it does

- **Merge selected files** from the Explorer context menu — multiple log files become one chronological view
- **Trace a request ID** across all opened log files
- **Timezone support** — UTC, Europe/Paris, America/New_York, etc.
- **`.gz` decompression** — read rotated logs directly
- **Multiple formats** — ISO 8601, Common Log Format (nginx), Syslog, JSON

The extension is built on top of [`@heygeppi/log-trace`](https://www.npmjs.com/package/@heygeppi/log-trace), a lightweight Node.js CLI that already handles the heavy lifting. The VS Code extension is a thin UI layer around it.

## Why Log Trace?

| Feature | Log Trace (free) | Log Tailor Pro ($4/mo) | Zovo Pro ($19) |
|---------|------------------|------------------------|----------------|
| Multi-file merge by timestamp | ✅ | Pro only | Pro only |
| .gz decompression | ✅ | ✅ | ✅ |
| Timezone support | ✅ | ❌ | ❌ |
| Request ID tracing across files | ✅ | ❌ | ❌ |
| Syslog / Common Log Format | ✅ | ❌ | ✅ (JSON only) |
| Telemetry | ❌ | Optional | ❌ |
| Source | MIT / GitHub | Closed | Closed |

## Installation

Search **"Log Trace"** in the VS Code Extensions view (`Ctrl+Shift+X` / `Cmd+Shift+X`), or install from the Marketplace:

[Log Trace - Multi-File Log Merger](https://marketplace.visualstudio.com/items?itemName=heygeppi.log-trace-vscode)

## Usage

1. Select multiple log files in the Explorer
2. Right-click → **Log Trace: Merge Selected Files**
3. Or use the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`):
   - **Log Trace: Merge Selected Files**
   - **Log Trace: Merge Files with Pattern...**
   - **Log Trace: Trace Request ID...**

The merged output opens in a read-only virtual document with columns: timestamp, source file, level, message.

## Open source

MIT licensed. Source code and issue tracker:

- GitHub: [heygeppi/log-trace-vscode](https://github.com/heygeppi/log-trace-vscode)
- npm core: [@heygeppi/log-trace](https://www.npmjs.com/package/@heygeppi/log-trace)

Feedback, bug reports, and feature requests are welcome on GitHub.
