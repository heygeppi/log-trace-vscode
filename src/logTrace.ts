import * as fs from 'fs';
import * as path from 'path';
import * as zlib from 'zlib';

export interface LogEntry {
  source: string;
  timestamp: string;
  line: string;
}

export interface LogTraceOptions {
  timezone: string;
  /** Cap lines read per file (0 or unset = no cap). Guards memory on huge logs. */
  maxLinesPerFile?: number;
}

export class LogTrace {
  private timezone: string;
  private maxLinesPerFile: number;

  constructor(options: LogTraceOptions) {
    this.timezone = options.timezone || 'UTC';
    this.maxLinesPerFile = options.maxLinesPerFile || 0;
  }

  async mergeFiles(filePaths: string[], pattern?: string): Promise<LogEntry[]> {
    const results: LogEntry[] = [];

    for (const filePath of filePaths) {
      try {
        const content = await this.readFile(filePath);
        const lines = content.split('\n');

        for (const rawLine of lines) {
          const line = rawLine.trim();
          // Skip blank lines (trailing newline at end of file produces one)
          if (line.length === 0) { continue; }
          if (!pattern || line.includes(pattern)) {
            const ts = this.extractTimestamp(line);
            const formattedTs = ts ? this.formatTimestamp(ts) : '???';
            results.push({
              source: path.basename(filePath),
              timestamp: formattedTs,
              line
            });
          }
        }
      } catch (err) {
        console.error(`Error reading ${filePath}:`, err);
      }
    }

    // Sort by UTC instant (ISO strings with differing offsets cannot be compared lexicographically)
    const epoch = (ts: string): number => (ts === '???' ? Number.POSITIVE_INFINITY : new Date(ts).getTime());
    results.sort((a, b) => epoch(a.timestamp) - epoch(b.timestamp));

    return results;
  }

  private readFile(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!fs.existsSync(filePath)) {
        reject(new Error(`File not found: ${filePath}`));
        return;
      }

      const buffer = fs.readFileSync(filePath);

      let text: string;
      if (filePath.endsWith('.gz')) {
        try {
          text = zlib.gunzipSync(buffer).toString('utf-8');
        } catch (err) {
          // Corrupted .gz — skip this file, keep the rest
          reject(err);
          return;
        }
      } else {
        text = buffer.toString('utf-8');
      }

      // Memory guard: cap lines read per file (default = first 200,000 lines).
      // Applied after decompression, so a 50 MB .gz that expands to millions
      // of lines is still truncated to the cap before parsing.
      const cap = this.maxLinesPerFile || 200000;
      let lineCount = 0;
      let lastNl = -1;
      for (let i = 0; i < text.length; i++) {
        if (text.charCodeAt(i) === 10) {
          lineCount++;
          lastNl = i;
          if (lineCount >= cap) break;
        }
      }
      if (lineCount > cap) {
        text = text.slice(0, lastNl === -1 ? text.length : lastNl);
      }

      resolve(text);
    });
  }

  private extractTimestamp(line: string): Date | null {
    // ISO 8601: 2026-12-11T15:19:00.000Z
    const isoMatch = line.match(/(\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)/);
    if (isoMatch) {
      return new Date(isoMatch[1]);
    }

    // Common log format: 11/Dec/2026:15:19:00 +0000
    const clfMatch = line.match(/(\d{2}\/\w{3}\/\d{4}:\d{2}:\d{2}:\d{2}\s[+-]\d{4})/);
    if (clfMatch) {
      const clfStr = clfMatch[1];
      const months: Record<string, string> = {
        Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
        Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12'
      };
      const parts = clfStr.match(/(\d{2})\/(\w{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2})\s([+-]\d{4})/);
      if (parts) {
        const [_, day, mon, year, hour, min, sec, tzStr] = parts;
        const month = months[mon];
        if (month) {
          const sign = tzStr[0];
          const tzHour = parseInt(tzStr.slice(1, 3), 10);
          const tzMin = parseInt(tzStr.slice(3), 10);
          const tzOffset = (sign === '+' ? 1 : -1) * (tzHour * 60 + tzMin);
          const utcMs = Date.UTC(+year, +month - 1, +day, +hour, +min, +sec) - tzOffset * 60000;
          return new Date(utcMs);
        }
      }
    }

    // Syslog: Dec 11 15:19:00 (no year, no timezone - assume local to target tz)
    const syslogMatch = line.match(/(\w{3}\s+\d{1,2}\s\d{2}:\d{2}:\d{2})/);
    if (syslogMatch) {
      const syslogStr = syslogMatch[1];
      const months: Record<string, string> = {
        Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
        Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12'
      };
      const parts = syslogStr.match(/(\w{3})\s+(\d{1,2})\s(\d{2}):(\d{2}):(\d{2})/);
      if (parts) {
        const [_, mon, day, hour, min, sec] = parts;
        const month = months[mon];
        if (month) {
          const year = new Date().getFullYear();
          return this.wallClockToUtc(year, +month, +day, +hour, +min, +sec, this.timezone);
        }
      }
    }

    return null;
  }

  private wallClockToUtc(year: number, month: number, day: number, hour: number, min: number, sec: number, tz: string): Date {
    const naive = Date.UTC(year, month - 1, day, hour, min, sec);
    let guess = naive;
    for (let i = 0; i < 2; i++) {
      guess = naive - this.tzOffsetMinutes(new Date(guess), tz) * 60000;
    }
    return new Date(guess);
  }

  private tzOffsetMinutes(date: Date, tz: string): number {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    const parts: Record<string, string> = {};
    for (const p of dtf.formatToParts(date)) {
      parts[p.type] = p.value;
    }
    const asUTC = Date.UTC(+parts.year, +parts.month - 1, +parts.day, (+parts.hour) % 24, +parts.minute, +parts.second);
    return (asUTC - date.getTime()) / 60000;
  }

  private formatTimestamp(date: Date): string {
    const dtf = new Intl.DateTimeFormat('sv-SE', {
      timeZone: this.timezone, hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    const local = dtf.format(date).replace(' ', 'T');
    const off = this.tzOffsetMinutes(date, this.timezone);
    const sign = off >= 0 ? '+' : '-';
    const abs = Math.abs(off);
    return `${local}${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(Math.abs(abs % 60)).padStart(2, '0')}`;
  }
}
