'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from 'react';
import { ArrowUpRight, Maximize2, Minimize2 } from 'lucide-react';
import { GithubIcon } from '@/components/site/github-icon';
import { copyText } from '@/lib/clipboard';
import {
  aderaxAnswer,
  commandAbout,
  commandContact,
  commandExperience,
  commandHelp,
  commandProjects,
  commandSkills,
  commandWelcome,
  findProject,
  localAnswer,
  projectAnswer,
  suggestCommands,
  ymsAnswer,
  type LocalMemory,
  type OutLine,
  type Seg,
  type TerminalData,
} from '@/lib/terminal';
import { cn } from '@/lib/utils';

type LogLine = OutLine & { id: number };
type AiRole = 'user' | 'assistant';

function ChipIcon({ icon }: { icon?: 'open' | 'live' | 'github' }) {
  if (icon === 'github') return <GithubIcon className="hl-chip-ic" />;
  return <ArrowUpRight className="hl-chip-ic" aria-hidden="true" />;
}

function SegView({
  seg,
  onRun,
  onCopy,
  copied,
}: {
  seg: Seg;
  onRun: (v: string) => void;
  onCopy: (v: string) => void;
  copied: string | null;
}) {
  switch (seg.t) {
    case 'text':
      return <>{seg.v}</>;
    case 'link':
      return (
        <a
          className="hl-a"
          href={seg.href}
          {...(/^https?:/i.test(seg.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {seg.label}
        </a>
      );
    case 'cmd':
      return (
        <button type="button" className="hl-cmd" onClick={() => onRun(seg.v)} title={`Run ${seg.v}`}>
          {seg.v}
        </button>
      );
    case 'action':
      return (
        <button
          type="button"
          className="hl-cmd hl-copy"
          onClick={() => onCopy(seg.value)}
          aria-label={`${seg.label}: ${seg.value}`}
        >
          {copied === seg.value ? 'Copied ✓' : seg.label}
        </button>
      );
    case 'chip':
      return (
        <a className="hl-chip is-primary" href={seg.href} target="_blank" rel="noopener noreferrer">
          <ChipIcon icon={seg.icon} />
          <span>{seg.label}</span>
        </a>
      );
    default:
      return null;
  }
}

function LogLineView({
  line,
  onRun,
  onCopy,
  copied,
}: {
  line: LogLine;
  onRun: (v: string) => void;
  onCopy: (v: string) => void;
  copied: string | null;
}) {
  if (line.tone === 'echo') {
    return (
      <div className="hl-line hl-t-echo">
        <span className="hl-echo-prompt" aria-hidden="true">
          ❯{' '}
        </span>
        {line.segs.map((s, i) => (s.t === 'text' ? <span key={i}>{s.v}</span> : null))}
      </div>
    );
  }
  const chipOnly = line.segs.length > 0 && line.segs.every((s) => s.t === 'chip');
  if (chipOnly) {
    return (
      <div className="hl-chips">
        {line.segs.map((s, i) =>
          s.t === 'chip' ? (
            <a
              key={i}
              className={cn('hl-chip', i === 0 && 'is-primary')}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ChipIcon icon={s.icon} />
              <span>{s.label}</span>
            </a>
          ) : null,
        )}
      </div>
    );
  }
  return (
    <div className={cn('hl-line', `hl-t-${line.tone ?? 'default'}`)}>
      {line.segs.map((s, i) => (
        <SegView key={i} seg={s} onRun={onRun} onCopy={onCopy} copied={copied} />
      ))}
    </div>
  );
}

function replyToLines(reply: string): OutLine[] {
  const out: OutLine[] = [];
  for (const rawLine of reply.split('\n')) {
    const line = rawLine
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/^#{1,6}\s*/, '')
      .replace(/`([^`]+)`/g, '$1')
      .trimEnd();
    if (!line.trim()) {
      out.push({ tone: 'default', segs: [{ t: 'text', v: '\u00A0' }] });
      continue;
    }
    const segs: Seg[] = [];
    const re = /(https?:\/\/[^\s)]+|\/(?:projects|android)\/[a-z0-9-]+)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line))) {
      if (m.index > last) segs.push({ t: 'text', v: line.slice(last, m.index) });
      const token = m[0].replace(/[.,;:!?]+$/, '');
      const trailing = m[0].slice(token.length);
      segs.push({ t: 'link', href: token, label: token });
      if (trailing) segs.push({ t: 'text', v: trailing });
      last = m.index + m[0].length;
    }
    if (last < line.length) segs.push({ t: 'text', v: line.slice(last) });
    out.push({ tone: 'default', segs: segs.length ? segs : [{ t: 'text', v: line }] });
  }
  return out;
}

export function Terminal({
  data,
  expanded,
  onToggleExpand,
  onFocusChange,
}: {
  data: TerminalData;
  expanded: boolean;
  onToggleExpand: () => void;
  onFocusChange: (focused: boolean) => void;
}) {
  const [lines, setLines] = useState<LogLine[]>(() => commandWelcome(data).map((l, i) => ({ ...l, id: i })));
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [aiOnline, setAiOnline] = useState<boolean | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const idRef = useRef(1000);
  const inputRef = useRef<HTMLInputElement>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const histIdx = useRef<number | null>(null);
  const draft = useRef('');
  const memoryRef = useRef<LocalMemory>({});
  const aiHistoryRef = useRef<{ role: AiRole; content: string }[]>([]);
  const aiStatusRef = useRef<'unknown' | 'online' | 'offline'>('unknown');
  const aiCooldownRef = useRef(0);
  const pendingRef = useRef(false);
  const mountedRef = useRef(true);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    fetch('/api/assistant', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { configured?: boolean } | null) => {
        if (!alive) return;
        const on = Boolean(j?.configured);
        aiStatusRef.current = on ? 'online' : 'offline';
        setAiOnline(on);
      })
      .catch(() => {
        if (!alive) return;
        aiStatusRef.current = 'offline';
        setAiOnline(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const el = outRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, pending]);

  const append = useCallback((items: OutLine[]) => {
    if (!items.length) return;
    setLines((prev) => [...prev, ...items.map((l) => ({ ...l, id: idRef.current++ }))]);
  }, []);

  const handleCopy = useCallback(async (v: string) => {
    const ok = await copyText(v);
    if (!ok) return;
    setCopied(v);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => {
      if (mountedRef.current) setCopied(null);
    }, 1800);
  }, []);

  const runCv = useCallback(async () => {
    const href = data.cvHref;
    append([{ tone: 'muted', segs: [{ t: 'text', v: 'Preparing CV download…' }] }]);
    if (/^https?:\/\//i.test(href)) {
      window.open(href, '_blank', 'noopener,noreferrer');
      append([{ tone: 'ok', segs: [{ t: 'text', v: 'Opened the CV link in a new tab.' }] }]);
      return;
    }
    try {
      const res = await fetch(href, { cache: 'no-store' });
      const type = res.headers.get('content-type') ?? '';
      if (!res.ok || !type.includes('pdf')) {
        append([
          {
            tone: 'err',
            segs: [
              {
                t: 'text',
                v: `The CV could not be downloaded right now (server responded ${res.status}). Try the Download CV button in the navigation, or contact Miskr directly.`,
              },
            ],
          },
        ]);
        return;
      }
      const blob = await res.blob();
      const disposition = res.headers.get('content-disposition') ?? '';
      const nameMatch = /filename="?([^";]+)"?/i.exec(disposition);
      const filename = nameMatch ? nameMatch[1] : `${data.profile.name.replace(/\s+/g, '-')}-CV.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      const kb = Math.max(1, Math.round(blob.size / 1024));
      append([
        { tone: 'ok', segs: [{ t: 'text', v: `Downloaded ${filename} (${kb} KB) — the same PDF as the Download CV button.` }] },
      ]);
    } catch {
      append([
        {
          tone: 'err',
          segs: [{ t: 'text', v: 'The CV could not be downloaded — the request failed. Try the Download CV button in the navigation.' }],
        },
      ]);
    }
  }, [append, data]);

  const answerQuestion = useCallback(
    async (text: string) => {
      const local = localAnswer(data, text, memoryRef.current);
      const status = aiStatusRef.current;
      const cooling = Date.now() < aiCooldownRef.current;
      const attemptAi = status !== 'offline' && !cooling && !pendingRef.current;

      if (attemptAi) {
        pendingRef.current = true;
        setPending(true);
        try {
          const payload = {
            messages: [...aiHistoryRef.current.slice(-10), { role: 'user' as const, content: text.slice(0, 1200) }],
          };
          const res = await fetch('/api/assistant', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(30_000),
          });
          const json = (await res.json().catch(() => null)) as
            | { ok?: boolean; reply?: string; code?: string; error?: string }
            | null;
          if (res.ok && json?.ok && typeof json.reply === 'string') {
            aiHistoryRef.current = [...payload.messages, { role: 'assistant' as const, content: json.reply }].slice(-10);
            aiStatusRef.current = 'online';
            if (mountedRef.current) setAiOnline(true);
            if (local.memory) memoryRef.current = local.memory;
            append([...replyToLines(json.reply), { tone: 'muted', segs: [{ t: 'text', v: '— AI assistant' }] }]);
            return;
          }
          if (json?.code === 'AI_UNCONFIGURED') {
            aiStatusRef.current = 'offline';
            if (mountedRef.current) setAiOnline(false);
          } else if (res.status === 429) {
            append([
              {
                tone: 'warn',
                segs: [{ t: 'text', v: json?.error || 'The AI assistant is rate-limited right now. The CLI commands still work.' }],
              },
            ]);
            return;
          } else if (json?.code === 'BAD_INPUT' || json?.code === 'TOO_LARGE') {
            if (json.code === 'TOO_LARGE') aiHistoryRef.current = aiHistoryRef.current.slice(-4);
            append([{ tone: 'warn', segs: [{ t: 'text', v: json.error || 'That message could not be sent to the AI assistant.' }] }]);
            return;
          } else {
            aiCooldownRef.current = Date.now() + 45_000;
          }
        } catch {
          aiCooldownRef.current = Date.now() + 45_000;
        } finally {
          pendingRef.current = false;
          if (mountedRef.current) setPending(false);
        }
      }

      if (local.lines.length > 0) {
        if (local.memory) memoryRef.current = local.memory;
        append([
          ...(attemptAi
            ? [
                {
                  tone: 'muted' as const,
                  segs: [{ t: 'text' as const, v: 'AI assistant is unavailable right now — answering from the local knowledge base:' }],
                },
              ]
            : []),
          ...local.lines,
          { tone: 'muted', segs: [{ t: 'text', v: '— local knowledge base' }] },
        ]);
        return;
      }

      append([
        { tone: 'err', segs: [{ t: 'text', v: `command not found: ${text}` }] },
        {
          tone: 'muted',
          segs: [{ t: 'text', v: 'Type ' }, { t: 'cmd', v: 'help' }, { t: 'text', v: ' to list commands, or ask about projects, skills or experience.' }],
        },
      ]);
    },
    [append, data],
  );

  const submit = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text) return;
      setValue('');
      histIdx.current = null;
      draft.current = '';
      const lower = text.toLowerCase();

      if (lower === 'clear') {
        setLines([]);
        return;
      }
      if (lower === 'home') {
        memoryRef.current = {};
        setLines(commandWelcome(data).map((l) => ({ ...l, id: idRef.current++ })));
        return;
      }

      setHistory((h) => (h[h.length - 1] === text ? h : [...h, text]));
      append([{ tone: 'echo', segs: [{ t: 'text', v: text }] }]);

      if (lower === 'help') {
        append(commandHelp(data));
        return;
      }
      if (lower === 'about' || lower === 'whoami') {
        append(commandAbout(data));
        return;
      }
      if (lower === 'skills') {
        append(commandSkills(data));
        return;
      }
      if (lower === 'experience') {
        append(commandExperience(data));
        return;
      }
      if (lower === 'projects' || lower === 'ls') {
        append(commandProjects(data));
        return;
      }
      if (lower === 'contact') {
        append(commandContact(data));
        return;
      }
      if (lower === 'cv' || lower === 'resume') {
        void runCv();
        return;
      }
      if (lower === 'yms') {
        append(ymsAnswer(data));
        return;
      }
      if (lower === 'aderax') {
        append(aderaxAnswer(data));
        return;
      }
      const project = findProject(data, text);
      if (project) {
        memoryRef.current = { topic: project.command };
        append(projectAnswer(data, project));
        return;
      }
      void answerQuestion(text);
    },
    [append, answerQuestion, data, runCv],
  );

  const suggestions = useMemo(() => suggestCommands(data, value), [data, value]);

  function onKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      if (e.nativeEvent.isComposing) e.preventDefault();
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      if (histIdx.current === null) {
        draft.current = value;
        histIdx.current = history.length;
      }
      if (histIdx.current > 0) {
        histIdx.current -= 1;
        setValue(history[histIdx.current]);
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx.current === null) return;
      if (histIdx.current < history.length - 1) {
        histIdx.current += 1;
        setValue(history[histIdx.current]);
      } else {
        histIdx.current = null;
        setValue(draft.current);
      }
      return;
    }
    if (e.key === 'Tab') {
      if (suggestions.length) {
        e.preventDefault();
        setValue(suggestions[0]);
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setLines([]);
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'c' && value) {
      e.preventDefault();
      append([{ tone: 'muted', segs: [{ t: 'text', v: `${value}^C` }] }]);
      setValue('');
      histIdx.current = null;
      return;
    }
    if (e.key === 'Escape' && expanded) {
      e.preventDefault();
      onToggleExpand();
    }
  }

  function onRootClick(e: ReactMouseEvent<HTMLDivElement>) {
    if (typeof window !== 'undefined' && window.getSelection()?.toString()) return;
    const target = e.target as Element | null;
    if (target && target.closest('a,button,input,label')) return;
    inputRef.current?.focus({ preventScroll: true });
  }

  const aiLabel = aiOnline === null ? 'AI …' : aiOnline ? 'AI online' : 'Local CLI';
  const aiTitle =
    aiOnline === true
      ? 'AI assistant online — ask questions in plain English'
      : aiOnline === false
        ? 'AI assistant not configured — the built-in local knowledge base answers common questions'
        : 'Checking AI assistant availability…';

  return (
    <div className="hl-term" data-hl-terminal onClick={onRootClick}>
      <div className="hl-term-head">
        <span className="hl-dot hl-dot-r" aria-hidden="true" />
        <span className="hl-dot hl-dot-y" aria-hidden="true" />
        <span className="hl-dot hl-dot-g" aria-hidden="true" />
        <span className="hl-term-title">miskr@portfolio — zsh</span>
        <span className="hl-term-head-right">
          <span className="hl-ai" data-on={aiOnline === true ? 'true' : 'false'} title={aiTitle} aria-label={aiTitle}>
            <i aria-hidden="true" />
            {aiLabel}
          </span>
          <button
            type="button"
            className="hl-expand"
            onClick={onToggleExpand}
            aria-label={expanded ? 'Restore laptop view' : 'Expand terminal'}
            aria-pressed={expanded}
            title={expanded ? 'Restore laptop view' : 'Expand terminal'}
          >
            {expanded ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
          </button>
        </span>
      </div>

      <div className="hl-term-out" ref={outRef} role="log" aria-live="polite" aria-label="Terminal output" tabIndex={-1}>
        {lines.map((l) => (
          <LogLineView key={l.id} line={l} onRun={submit} onCopy={handleCopy} copied={copied} />
        ))}
        {pending ? <div className="hl-line hl-t-muted hl-thinking">assistant is thinking</div> : null}
      </div>

      <div className="hl-term-foot">
        {suggestions.length > 0 ? (
          <div className="hl-suggest" aria-label="Command suggestions">
            {suggestions.map((s) => (
              <button key={s} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => submit(s)} title={`Run ${s}`}>
                {s}
              </button>
            ))}
            <span className="hl-suggest-hint" aria-hidden="true">
              Tab to complete
            </span>
          </div>
        ) : null}
        <form
          className="hl-inputrow"
          onSubmit={(e) => {
            e.preventDefault();
            submit(value);
          }}
        >
          <label htmlFor="hl-term-input" className="hl-prompt">
            visitor@portfolio<span>:</span>~<b>$</b>
          </label>
          <div className="hl-inputwrap">
            <input
              id="hl-term-input"
              ref={inputRef}
              className="hl-term-input"
              type="text"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (histIdx.current !== null) histIdx.current = null;
              }}
              onKeyDown={onKeyDown}
              onFocus={() => onFocusChange(true)}
              onBlur={() => onFocusChange(false)}
              placeholder={pending ? 'assistant is thinking…' : 'type a command or ask a question'}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="send"
              maxLength={600}
              aria-label="Terminal input. Type a command such as help, projects or cv, or ask a question about Miskr's work."
            />
            {value === '' ? <span className="hl-caret" aria-hidden="true" /> : null}
          </div>
        </form>
      </div>
    </div>
  );
}
