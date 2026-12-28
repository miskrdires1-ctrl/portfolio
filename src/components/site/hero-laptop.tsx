'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';
import { Terminal } from '@/components/site/terminal';
import type { TerminalData } from '@/lib/terminal';
import { cn } from '@/lib/utils';

const BASE = { rx: 11, ry: -23, rz: -3 };
const EXPANDED = { rx: 2, ry: 0, rz: 0 };
const ZERO = { x: 0, y: 0, z: 0 };
const PITCH_MIN = -19;
const PITCH_MAX = 27;
const YAW_MIN = -34;
const YAW_MAX = 52;

const KB_ROWS: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 6, 1, 1, 1, 1],
];

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

type DragState = {
  id: number;
  sx: number;
  sy: number;
  dx0: number;
  dy0: number;
  active: boolean;
  pointerType: string;
};

export function HeroLaptop({ data }: { data: TerminalData }) {
  const [expanded, setExpanded] = useState(false);
  const [exited, setExited] = useState(false);

  const sceneRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const expandedRef = useRef(false);
  const typingRef = useRef(false);
  const dragStateRef = useRef<DragState | null>(null);
  const dragRef = useRef({ x: 0, y: 0 });
  const hoverRef = useRef({ ...ZERO });
  const curRef = useRef({ ...BASE });
  const rafRef = useRef<number | null>(null);

  const computeTarget = useCallback(() => {
    if (expandedRef.current) return { ...EXPANDED };
    const d = dragRef.current;
    const h = typingRef.current ? ZERO : hoverRef.current;
    return {
      rx: BASE.rx + clamp(d.x + h.x, PITCH_MIN, PITCH_MAX),
      ry: BASE.ry + clamp(d.y + h.y, YAW_MIN, YAW_MAX),
      rz: BASE.rz + h.z,
    };
  }, []);

  const applyVars = useCallback(() => {
    const el = sceneRef.current;
    if (!el) return;
    const c = curRef.current;
    el.style.setProperty('--hl-rx', `${c.rx.toFixed(2)}deg`);
    el.style.setProperty('--hl-ry', `${c.ry.toFixed(2)}deg`);
    el.style.setProperty('--hl-rz', `${c.rz.toFixed(2)}deg`);
  }, []);

  const wake = useCallback(() => {
    const el = sceneRef.current;
    if (!el) return;
    const reduce =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      curRef.current = computeTarget();
      applyVars();
      return;
    }
    if (rafRef.current !== null) return;
    const tick = () => {
      const t = computeTarget();
      const c = curRef.current;
      const k = 0.12;
      c.rx += (t.rx - c.rx) * k;
      c.ry += (t.ry - c.ry) * k;
      c.rz += (t.rz - c.rz) * k;
      applyVars();
      if (Math.abs(t.rx - c.rx) < 0.02 && Math.abs(t.ry - c.ry) < 0.02 && Math.abs(t.rz - c.rz) < 0.02) {
        curRef.current = { rx: t.rx, ry: t.ry, rz: t.rz };
        applyVars();
        rafRef.current = null;
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [applyVars, computeTarget]);

  useEffect(() => {
    applyVars();
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [applyVars]);

  useEffect(() => {
    const el = viewRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting && en.intersectionRatio === 0) setExited(true);
          else if (en.isIntersecting) setExited(false);
        }
      },
      { threshold: [0, 0.05] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggleExpand = useCallback(() => {
    const next = !expandedRef.current;
    expandedRef.current = next;
    setExpanded(next);
    const el = sceneRef.current;
    if (el) {
      hoverRef.current = { ...ZERO };
      if (next) el.style.setProperty('--hl-scale', '1');
      else el.style.removeProperty('--hl-scale');
    }
    wake();
  }, [wake]);

  const onFocusChange = useCallback(
    (focused: boolean) => {
      typingRef.current = focused;
      wake();
    },
    [wake],
  );

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    const target = e.target as Element | null;
    if (target && target.closest('[data-hl-terminal]')) return;
    if (expandedRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragStateRef.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      dx0: dragRef.current.x,
      dy0: dragRef.current.y,
      active: false,
      pointerType: e.pointerType,
    };
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const st = dragStateRef.current;
    if (st && st.id === e.pointerId) {
      const dx = e.clientX - st.sx;
      const dy = e.clientY - st.sy;
      if (!st.active) {
        if (st.pointerType === 'mouse') {
          if (Math.abs(dx) + Math.abs(dy) < 4) return;
          st.active = true;
        } else {
          if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
            dragStateRef.current = null;
            return;
          }
          if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy) * 1.15) st.active = true;
          else return;
        }
        try {
          sceneRef.current?.setPointerCapture(e.pointerId);
        } catch {
          /* pointer capture is best-effort */
        }
        sceneRef.current?.classList.add('is-dragging');
      }
      dragRef.current = {
        x: clamp(st.dx0 - dy * 0.22, PITCH_MIN, PITCH_MAX),
        y: clamp(st.dy0 + dx * 0.32, YAW_MIN, YAW_MAX),
      };
      hoverRef.current = { ...ZERO };
      wake();
      return;
    }
    if (e.pointerType === 'mouse' && !expandedRef.current) {
      const el = sceneRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
      const ny = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
      hoverRef.current = { x: -ny * 12, y: nx * 18, z: nx * 2.5 };
      wake();
    }
  }

  function endDrag(e: ReactPointerEvent<HTMLDivElement>) {
    const st = dragStateRef.current;
    if (st && st.id === e.pointerId) {
      if (st.active) {
        try {
          sceneRef.current?.releasePointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
      }
      dragStateRef.current = null;
      sceneRef.current?.classList.remove('is-dragging');
    }
  }

  function onPointerLeave() {
    if (dragStateRef.current?.active) return;
    hoverRef.current = { ...ZERO };
    wake();
  }

  function onDoubleClick(e: ReactMouseEvent<HTMLDivElement>) {
    const target = e.target as Element | null;
    if (target && target.closest('[data-hl-terminal]')) return;
    if (expandedRef.current) return;
    dragRef.current = { x: 0, y: 0 };
    hoverRef.current = { ...ZERO };
    wake();
  }

  function onSceneKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
    if (expandedRef.current) return;
    let handled = true;
    if (e.key === 'ArrowLeft') dragRef.current = { ...dragRef.current, y: clamp(dragRef.current.y - 5, YAW_MIN, YAW_MAX) };
    else if (e.key === 'ArrowRight') dragRef.current = { ...dragRef.current, y: clamp(dragRef.current.y + 5, YAW_MIN, YAW_MAX) };
    else if (e.key === 'ArrowUp') dragRef.current = { ...dragRef.current, x: clamp(dragRef.current.x - 4, PITCH_MIN, PITCH_MAX) };
    else if (e.key === 'ArrowDown') dragRef.current = { ...dragRef.current, x: clamp(dragRef.current.x + 4, PITCH_MIN, PITCH_MAX) };
    else if (e.key === '0' || e.key === 'Home') dragRef.current = { x: 0, y: 0 };
    else handled = false;
    if (handled) {
      e.preventDefault();
      hoverRef.current = { ...ZERO };
      wake();
    }
  }

  return (
    <div ref={viewRef} className="hl-view" data-exited={exited ? 'true' : 'false'}>
      <div className="hl-enter">
        <div className="hl-float">
          <div
            ref={sceneRef}
            className={cn('hl-scene', expanded && 'is-expanded')}
            tabIndex={0}
            role="group"
            title="Drag to rotate · double-click to reset · the terminal on the screen is live"
            aria-label="Interactive 3D laptop. Drag it or use the arrow keys to rotate it, and press 0 to reset the view. The terminal on its screen is fully interactive — click inside it to type."
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={onPointerLeave}
            onDoubleClick={onDoubleClick}
            onKeyDown={onSceneKeyDown}
          >
            <div className="hl-shadow" aria-hidden="true" />
            <div className="hl-rig">
              <div className="hl-lid">
                <div className="hl-lid-back" aria-hidden="true" />
                <div className="hl-bezel">
                  <span className="hl-camera" aria-hidden="true" />
                  <div className="hl-display">
                    <Terminal data={data} expanded={expanded} onToggleExpand={toggleExpand} onFocusChange={onFocusChange} />
                  </div>
                </div>
                <div className="hl-glare" aria-hidden="true" />
              </div>
              <div className="hl-hinge" aria-hidden="true" />
              <div className="hl-base-edge" aria-hidden="true" />
              <div className="hl-base" aria-hidden="true">
                <div className="hl-kb">
                  {KB_ROWS.flatMap((row, r) =>
                    row.map((span, c) => <span key={`${r}-${c}`} className={cn('hl-key', span > 1 && 'is-space')} />),
                  )}
                </div>
                <div className="hl-trackpad" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
