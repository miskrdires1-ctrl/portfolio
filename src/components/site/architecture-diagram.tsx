'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import {
  AppWindow,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Cpu,
  Database,
  HardDrive,
  LocateFixed,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Scan,
  Server,
  User,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { FLOW_TYPES, FLOW_TYPE_META, KIND_META, LAYER_META, nodeLayer } from '@/lib/architecture/types';
import type { ArchEdge, ArchFlow, ArchLayer, ArchNode, FlowType, NodeKind, ProjectArchitecture } from '@/lib/architecture/types';
import { cn } from '@/lib/utils';

const NODE_W = 176;
const NODE_H = 64;
const GAP_X = 64;
const GAP_Y = 74;
const PAD = 28;
const STEP_MS = 1700;
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

const KIND_ICON: Record<NodeKind, LucideIcon> = {
  actor: User,
  interface: AppWindow,
  service: Server,
  database: Database,
  storage: HardDrive,
  worker: Cpu,
  external: Cloud,
};

const LAYER_STYLE: Record<ArchLayer, { fill: string; stroke: string; dash?: string }> = {
  implemented: { fill: '#ffffff', stroke: '#d8cfbf' },
  external: { fill: '#fbf7ef', stroke: '#c9ad86' },
  optional: { fill: '#fffdf8', stroke: '#a27e55', dash: '5 3' },
  planned: { fill: '#f3f0e9', stroke: '#a39d91', dash: '2 4' },
};

type View = { s: number; x: number; y: number };
type Selection = { type: 'node' | 'edge'; id: string } | null;

interface PlacedNode extends ArchNode {
  x: number;
  y: number;
  cx: number;
  cy: number;
  lines: string[];
  layer: ArchLayer;
}

interface RoutedEdge extends ArchEdge {
  d: string;
  lx: number;
  ly: number;
  anchor: 'start' | 'middle';
  color: string;
  layer: ArchLayer;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function wrapLabel(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars) cur = next;
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  const kept = lines.slice(0, maxLines).map((l) => (l.length > maxChars ? `${l.slice(0, maxChars - 1)}…` : l));
  if (lines.length > maxLines) {
    const lastIdx = kept.length - 1;
    kept[lastIdx] = `${kept[lastIdx].slice(0, Math.max(1, maxChars - 1))}…`;
  }
  return kept.length > 0 ? kept : [text.slice(0, maxChars)];
}

function clampView(v: View, vbW: number, vbH: number): View {
  const s = clamp(v.s, MIN_ZOOM, MAX_ZOOM);
  return {
    s,
    x: clamp(v.x, vbW * (1 - s), 0),
    y: clamp(v.y, vbH * (1 - s), 0),
  };
}

const FOCUSABLE_RESET: View = { s: 1, x: 0, y: 0 };

export function ArchitectureDiagram({
  data,
  autoPlay = false,
  compact = false,
  hideNotes = false,
  className,
}: {
  data: ProjectArchitecture;
  autoPlay?: boolean;
  compact?: boolean;
  hideNotes?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [flowId, setFlowId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sel, setSel] = useState<Selection>(null);
  const [view, setView] = useState<View>(FOCUSABLE_RESET);
  const [boxW, setBoxW] = useState(0);
  const [fs, setFs] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [dragging, setDragging] = useState(false);

  const viewRef = useRef(view);
  viewRef.current = view;
  const userMoved = useRef(false);
  const playedRef = useRef(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const panRef = useRef<{ pointerId: number; startVbX: number; startVbY: number; viewX: number; viewY: number } | null>(null);
  const pinchRef = useRef<{ dist: number; midX: number; midY: number; view: View } | null>(null);
  const downRef = useRef<{ target: EventTarget | null; x: number; y: number; moved: boolean } | null>(null);

  const { placed, routed, vbW, vbH, nodeMap, edgeMap, edgeTypes, layerCounts } = useMemo(() => {
    const maxCol = data.nodes.reduce((m, n) => Math.max(m, n.col), 0);
    const maxRow = data.nodes.reduce((m, n) => Math.max(m, n.row), 0);
    const width = PAD * 2 + maxCol * (NODE_W + GAP_X) + NODE_W;
    const height = PAD * 2 + maxRow * (NODE_H + GAP_Y) + NODE_H;
    const nodes: PlacedNode[] = data.nodes.map((n) => {
      const x = PAD + n.col * (NODE_W + GAP_X);
      const y = PAD + n.row * (NODE_H + GAP_Y);
      return {
        ...n,
        x,
        y,
        cx: x + NODE_W / 2,
        cy: y + NODE_H / 2,
        lines: wrapLabel(n.short ?? n.label, 17, 2),
        layer: nodeLayer(n),
      };
    });
    const map = new Map(nodes.map((n) => [n.id, n]));
    const groups = new Map<string, ArchEdge[]>();
    for (const e of data.edges) {
      const key = [e.from, e.to].sort().join('|');
      const list = groups.get(key);
      if (list) list.push(e);
      else groups.set(key, [e]);
    }
    const edges: RoutedEdge[] = [];
    for (const list of groups.values()) {
      list.forEach((e, idx) => {
        const a = map.get(e.from);
        const b = map.get(e.to);
        if (!a || !b) return;
        const off = (idx - (list.length - 1) / 2) * 12;
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const horizontal = Math.abs(dx) >= Math.abs(dy) * 0.85;
        let d: string;
        let lx: number;
        let ly: number;
        let anchor: 'start' | 'middle';
        if (horizontal) {
          const dir = Math.sign(dx) || 1;
          const sx = a.cx + dir * (NODE_W / 2);
          const ex = b.cx - dir * (NODE_W / 2);
          const sy = a.cy + off;
          const ey = b.cy + off;
          const mx = (sx + ex) / 2;
          d = `M ${sx} ${sy} C ${mx} ${sy}, ${mx} ${ey}, ${ex} ${ey}`;
          lx = mx;
          ly = (sy + ey) / 2 - 8;
          anchor = 'middle';
        } else {
          const dir = Math.sign(dy) || 1;
          const sy = a.cy + dir * (NODE_H / 2);
          const ey = b.cy - dir * (NODE_H / 2);
          const sx = a.cx + off;
          const ex = b.cx + off;
          const my = (sy + ey) / 2;
          d = `M ${sx} ${sy} C ${sx} ${my}, ${ex} ${my}, ${ex} ${ey}`;
          lx = (sx + ex) / 2 + 8;
          ly = my + 3;
          anchor = 'start';
        }
        edges.push({
          ...e,
          d,
          lx,
          ly,
          anchor,
          color: FLOW_TYPE_META[e.type].color,
          layer: e.layer ?? 'implemented',
        });
      });
    }
    const types = FLOW_TYPES.filter((t) => data.edges.some((e) => e.type === t));
    const counts: Record<ArchLayer, number> = { implemented: 0, external: 0, optional: 0, planned: 0 };
    for (const n of nodes) counts[n.layer] += 1;
    return {
      placed: nodes,
      routed: edges,
      vbW: width,
      vbH: height,
      nodeMap: map,
      edgeMap: new Map(edges.map((e) => [e.id, e])),
      edgeTypes: types,
      layerCounts: counts,
    };
  }, [data]);

  const dimsRef = useRef({ w: vbW, h: vbH });
  dimsRef.current = { w: vbW, h: vbH };

  const flow = useMemo(() => data.flows.find((f) => f.id === flowId) ?? null, [data.flows, flowId]);

  const stepIndex = flow ? Math.min(step, flow.steps.length - 1) : 0;
  const currentStep = flow ? flow.steps[stepIndex] : null;

  const flowState = useMemo(() => {
    const currentNodes = new Set<string>();
    const visitedNodes = new Set<string>();
    const flowNodes = new Set<string>();
    const flowEdges = new Set<string>();
    const pastEdges = new Set<string>();
    if (!flow) return { currentNodes, visitedNodes, flowNodes, flowEdges, currentEdges: new Set<string>(), pastEdges };
    flow.steps.forEach((s, i) => {
      flowNodes.add(s.node);
      if (i <= stepIndex) visitedNodes.add(s.node);
      if (i === stepIndex) currentNodes.add(s.node);
      if (s.edge) {
        flowEdges.add(s.edge);
        if (i === stepIndex) pastEdges.add(s.edge);
        if (i < stepIndex) pastEdges.add(s.edge);
      }
    });
    const currentEdges = new Set<string>();
    if (flow.steps[stepIndex]?.edge) currentEdges.add(flow.steps[stepIndex].edge as string);
    return { currentNodes, visitedNodes, flowNodes, flowEdges, currentEdges, pastEdges };
  }, [flow, stepIndex]);

  // --- playback -----------------------------------------------------------
  useEffect(() => {
    if (!flow || !playing) return;
    const t = window.setTimeout(() => {
      if (step < flow.steps.length - 1) setStep(step + 1);
      else setPlaying(false);
    }, STEP_MS);
    return () => window.clearTimeout(t);
  }, [flow, playing, step]);

  const startFlowAt = useCallback(
    (id: string, index: number) => {
      setFlowId(id);
      setStep(index);
      setPlaying(true);
      setSel(null);
      userMoved.current = false;
    },
    [],
  );

  const startFlow = useCallback(
    (id: string) => {
      startFlowAt(id, 0);
    },
    [startFlowAt],
  );

  const togglePlay = useCallback(() => {
    if (!flow) {
      if (data.flows[0]) startFlow(data.flows[0].id);
      return;
    }
    if (playing) {
      setPlaying(false);
      return;
    }
    if (step >= flow.steps.length - 1) setStep(0);
    setPlaying(true);
    userMoved.current = false;
  }, [flow, playing, step, data.flows, startFlow]);

  const restart = useCallback(() => {
    if (!flow) {
      if (data.flows[0]) startFlow(data.flows[0].id);
      return;
    }
    setStep(0);
    setPlaying(true);
    userMoved.current = false;
    setSel(null);
  }, [flow, data.flows, startFlow]);

  const resetView = useCallback(() => {
    userMoved.current = false;
    setView(FOCUSABLE_RESET);
  }, []);

  const resetAll = useCallback(() => {
    setFlowId(null);
    setStep(0);
    setPlaying(false);
    setSel(null);
    userMoved.current = false;
    setView(FOCUSABLE_RESET);
  }, []);

  // --- autoplay once when scrolled into view --------------------------------
  useEffect(() => {
    if (!autoPlay || playedRef.current) return;
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const first = data.flows[0];
    if (!first) return;
    const io = new IntersectionObserver(
      (entries) => {
        const en = entries[0];
        if (!en || !en.isIntersecting || en.intersectionRatio < 0.3 || playedRef.current) return;
        playedRef.current = true;
        const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        setFlowId(first.id);
        setStep(0);
        setPlaying(!reduce);
        setSel(null);
        userMoved.current = false;
        io.disconnect();
      },
      { threshold: [0.3] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [autoPlay, data.flows]);

  // --- container measurement, fullscreen & hover-zoom wheel ------------------
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    setBoxW(el.clientWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      setBoxW(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = boxW > 0 && boxW < 500;

  const isFull = fs || expanded;

  useEffect(() => {
    const onChange = () => setFs(document.fullscreenElement === rootRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    if (!isFull) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && expanded && document.fullscreenElement !== rootRef.current) {
        setExpanded(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isFull, expanded]);

  const toggleFullscreen = useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement === el) {
      document.exitFullscreen?.().catch(() => undefined);
      return;
    }
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (typeof el.requestFullscreen === 'function') {
      el.requestFullscreen().catch(() => setExpanded(true));
    } else {
      setExpanded(true);
    }
  }, [expanded]);

  const toVb = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const { w, h } = dimsRef.current;
    const scale = Math.min(rect.width / w, rect.height / h) || 1;
    const offX = (rect.width - w * scale) / 2;
    const offY = (rect.height - h * scale) / 2;
    return { x: (clientX - rect.left - offX) / scale, y: (clientY - rect.top - offY) / scale };
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (ev: WheelEvent) => {
      if (!ev.ctrlKey && !ev.metaKey) return;
      ev.preventDefault();
      const p = toVb(ev.clientX, ev.clientY);
      const v = viewRef.current;
      const factor = ev.deltaY < 0 ? 1.12 : 1 / 1.12;
      const s = clamp(v.s * factor, MIN_ZOOM, MAX_ZOOM);
      const cx = (p.x - v.x) / v.s;
      const cy = (p.y - v.y) / v.s;
      userMoved.current = true;
      setView(clampView({ s, x: p.x - cx * s, y: p.y - cy * s }, dimsRef.current.w, dimsRef.current.h));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [toVb]);

  const zoomBy = useCallback((factor: number) => {
    const { w, h } = dimsRef.current;
    const v = viewRef.current;
    const s = clamp(v.s * factor, MIN_ZOOM, MAX_ZOOM);
    const cx = (w / 2 - v.x) / v.s;
    const cy = (h / 2 - v.y) / v.s;
    userMoved.current = true;
    setView(clampView({ s, x: w / 2 - cx * s, y: h / 2 - cy * s }, w, h));
  }, []);

  // --- auto-follow the focused node on narrow screens ------------------------
  const focusNodeId = sel?.type === 'node' ? sel.id : (currentStep?.node ?? null);
  useEffect(() => {
    if (!narrow) return;
    if (userMoved.current) return;
    if (!focusNodeId) {
      setView(FOCUSABLE_RESET);
      return;
    }
    const n = nodeMap.get(focusNodeId);
    if (!n) return;
    const s = clamp(vbW / 520, 1.3, 3.2);
    const x = clamp(vbW / 2 - s * n.cx, vbW * (1 - s), 0);
    const y = clamp(vbH / 2 - s * n.cy, vbH * (1 - s), 0);
    setView({ s, x, y });
  }, [narrow, focusNodeId, nodeMap, vbW, vbH]);

  // --- pointer gestures: pan, pinch, tap -------------------------------------
  const handleTap = useCallback((target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest('[data-node],[data-edge]') : null;
    if (!el) {
      setSel(null);
      return;
    }
    const nodeId = el.getAttribute('data-node');
    if (nodeId) {
      setSel({ type: 'node', id: nodeId });
      return;
    }
    const edgeId = el.getAttribute('data-edge');
    if (edgeId) setSel({ type: 'edge', id: edgeId });
  }, []);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const p = toVb(e.clientX, e.clientY);
      pointers.current.set(e.pointerId, p);
      downRef.current = { target: e.target, x: e.clientX, y: e.clientY, moved: false };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      const count = pointers.current.size;
      if (count === 1) {
        panRef.current = {
          pointerId: e.pointerId,
          startVbX: p.x,
          startVbY: p.y,
          viewX: viewRef.current.x,
          viewY: viewRef.current.y,
        };
        pinchRef.current = null;
        setDragging(true);
      } else if (count === 2) {
        const pts = Array.from(pointers.current.values());
        pinchRef.current = {
          dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
          midX: (pts[0].x + pts[1].x) / 2,
          midY: (pts[0].y + pts[1].y) / 2,
          view: viewRef.current,
        };
        panRef.current = null;
      }
    },
    [toVb],
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!pointers.current.has(e.pointerId)) return;
      const p = toVb(e.clientX, e.clientY);
      pointers.current.set(e.pointerId, p);
      const down = downRef.current;
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true;
      const { w, h } = dimsRef.current;
      if (pointers.current.size === 2 && pinchRef.current) {
        const pts = Array.from(pointers.current.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        const p0 = pinchRef.current;
        const s = clamp(p0.view.s * (dist / p0.dist), MIN_ZOOM, MAX_ZOOM);
        const cx = (p0.midX - p0.view.x) / p0.view.s;
        const cy = (p0.midY - p0.view.y) / p0.view.s;
        userMoved.current = true;
        setView(clampView({ s, x: midX - cx * s, y: midY - cy * s }, w, h));
        return;
      }
      const pan = panRef.current;
      if (pointers.current.size === 1 && pan && pan.pointerId === e.pointerId && down?.moved) {
        userMoved.current = true;
        setView(clampView({ s: viewRef.current.s, x: pan.viewX + (p.x - pan.startVbX), y: pan.viewY + (p.y - pan.startVbY) }, w, h));
      }
    },
    [toVb],
  );

  const endPointer = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
      pointers.current.delete(e.pointerId);
      if (pointers.current.size < 2) pinchRef.current = null;
      if (pointers.current.size === 1) {
        const [id, p] = Array.from(pointers.current.entries())[0];
        panRef.current = {
          pointerId: id,
          startVbX: p.x,
          startVbY: p.y,
          viewX: viewRef.current.x,
          viewY: viewRef.current.y,
        };
      }
      if (pointers.current.size === 0) {
        const down = downRef.current;
        downRef.current = null;
        panRef.current = null;
        setDragging(false);
        if (!cancelled && down && !down.moved) handleTap(down.target);
      }
    },
    [handleTap],
  );

  // --- selection helpers ------------------------------------------------------
  const selectNode = useCallback((id: string) => setSel({ type: 'node', id }), []);
  const selectEdge = useCallback((id: string) => setSel({ type: 'edge', id }), []);

  const onNodeKeyDown = useCallback((e: ReactKeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSel({ type: 'node', id });
    }
  }, []);

  // --- derived data for panels --------------------------------------------------
  const selectedNode = sel?.type === 'node' ? (nodeMap.get(sel.id) ?? null) : null;
  const selectedEdge = sel?.type === 'edge' ? (edgeMap.get(sel.id) ?? null) : null;

  const relationships = useMemo(() => {
    if (!selectedNode) return [];
    return routed
      .filter((e) => e.from === selectedNode.id || e.to === selectedNode.id)
      .map((e) => {
        const outgoing = e.from === selectedNode.id;
        const peer = nodeMap.get(outgoing ? e.to : e.from);
        return { edge: e, outgoing, peer };
      });
  }, [routed, selectedNode, nodeMap]);

  const nodeFlows = useMemo(() => {
    if (!selectedNode) return [];
    return data.flows
      .map((f) => ({ flow: f, index: f.steps.findIndex((s) => s.node === selectedNode.id) }))
      .filter((x) => x.index >= 0);
  }, [data.flows, selectedNode]);

  const edgeFlows = useMemo(() => {
    if (!selectedEdge) return [];
    return data.flows
      .map((f) => ({ flow: f, index: f.steps.findIndex((s) => s.edge === selectedEdge.id) }))
      .filter((x) => x.index >= 0);
  }, [data.flows, selectedEdge]);

  const hasFlow = flow !== null;

  const nodeVisualState = (id: string): 'current' | 'visited' | 'flow' | 'idle' | 'dim' => {
    if (!hasFlow) return sel?.type === 'node' && sel.id === id ? 'current' : 'idle';
    if (flowState.currentNodes.has(id)) return 'current';
    if (flowState.visitedNodes.has(id)) return 'visited';
    if (flowState.flowNodes.has(id)) return 'flow';
    return 'dim';
  };

  const edgeVisualState = (id: string): 'current' | 'past' | 'flow' | 'idle' | 'dim' => {
    if (!hasFlow) return 'idle';
    if (flowState.currentEdges.has(id)) return 'current';
    if (flowState.pastEdges.has(id)) return 'past';
    if (flowState.flowEdges.has(id)) return 'flow';
    return 'dim';
  };

  const showEdgeLabel = (e: RoutedEdge) => {
    if (!e.label) return false;
    if (flowState.currentEdges.has(e.id)) return true;
    if (sel?.type === 'edge' && sel.id === e.id) return true;
    if (selectedNode && (e.from === selectedNode.id || e.to === selectedNode.id)) return true;
    return false;
  };

  const full = isFull;

  const legendBody = (
    <>
          <div>
            <p className="arch-panel-label">Flow types in this diagram</p>
            <ul className="mt-1.5 grid gap-1.5">
              {edgeTypes.map((t: FlowType) => (
                <li key={t} className="flex items-start gap-2 text-[12.5px] leading-snug text-[#4a473f]">
                  <span className="arch-dot-swatch mt-1" style={{ backgroundColor: FLOW_TYPE_META[t].color }} aria-hidden="true" />
                  <span>
                    <span className="font-medium text-[#1c1b19]">{FLOW_TYPE_META[t].label}</span> — {FLOW_TYPE_META[t].description}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="arch-panel-label">Component layers</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] text-[#4a473f]">
              {(Object.keys(LAYER_META) as ArchLayer[])
                .filter((l) => layerCounts[l] > 0)
                .map((l) => (
                  <li key={l} className="flex items-center gap-1.5" title={LAYER_META[l].description}>
                    <span
                      className="arch-swatch"
                      style={{
                        backgroundColor: LAYER_STYLE[l].fill,
                        borderColor: LAYER_STYLE[l].stroke,
                        borderStyle: l === 'implemented' || l === 'external' ? 'solid' : 'dashed',
                      }}
                      aria-hidden="true"
                    />
                    <span>
                      {LAYER_META[l].label} <span className="text-[#8a7f6c]">({layerCounts[l]})</span>
                    </span>
                  </li>
                ))}
            </ul>
          </div>
    </>
  );

  return (
    <div
      ref={rootRef}
      data-full={full ? 'true' : 'false'}
      data-arch={data.title}
      className={cn('arch-root', expanded && !fs && 'arch-root-expanded', className)}
    >
      {/* Toolbar */}
      <div className="arch-toolbar" role="toolbar" aria-label="Diagram controls">
        <div className="arch-toolbar-group">
          <select
            className="arch-select"
            aria-label="Select a flow"
            value={flowId ?? ''}
            onChange={(e) => {
              const id = e.target.value;
              if (!id) {
                setFlowId(null);
                setStep(0);
                setPlaying(false);
              } else {
                startFlow(id);
              }
            }}
          >
            <option value="">Select a flow…</option>
            {data.flows.map((f, i) => (
              <option key={f.id} value={f.id}>
                {i + 1}. {f.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="arch-btn arch-btn-primary"
            onClick={togglePlay}
            aria-label={playing ? 'Pause flow animation' : 'Play flow animation'}
            title={playing ? 'Pause' : 'Play'}
          >
            {playing ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button type="button" className="arch-btn" onClick={restart} aria-label="Restart flow from the first step" title="Restart">
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Restart</span>
          </button>
          <button type="button" className="arch-btn" onClick={resetAll} aria-label="Reset flow, selection and view" title="Reset">
            <X className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
        <div className="arch-toolbar-group">
          <button type="button" className="arch-btn arch-btn-icon" onClick={() => zoomBy(1 / 1.25)} aria-label="Zoom out" title="Zoom out">
            <ZoomOut className="size-3.5" aria-hidden="true" />
          </button>
          <span className="arch-zoom" aria-label={`Zoom level ${Math.round(view.s * 100)} percent`}>
            {Math.round(view.s * 100)}%
          </span>
          <button type="button" className="arch-btn arch-btn-icon" onClick={() => zoomBy(1.25)} aria-label="Zoom in" title="Zoom in">
            <ZoomIn className="size-3.5" aria-hidden="true" />
          </button>
          <button type="button" className="arch-btn arch-btn-icon" onClick={resetView} aria-label="Reset view to fit" title="Reset view">
            <Scan className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="arch-btn arch-btn-icon"
            onClick={toggleFullscreen}
            aria-label={full ? 'Exit fullscreen' : 'Open diagram in fullscreen'}
            title={full ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {full ? <Minimize2 className="size-3.5" aria-hidden="true" /> : <Maximize2 className="size-3.5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Viewport */}
      <div
        ref={viewportRef}
        className={cn('arch-viewport', compact ? 'arch-viewport-compact' : 'arch-viewport-full', full && 'arch-viewport-fullscreen')}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endPointer(e, false)}
        onPointerCancel={(e) => endPointer(e, true)}
      >
        <svg
          ref={svgRef}
          className="arch-svg"
          viewBox={`0 0 ${vbW} ${vbH}`}
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label={`${data.title} — interactive architecture diagram with ${placed.length} components and ${data.edges.length} connections`}
        >
          <defs>
            {edgeTypes.map((t) => (
              <marker
                key={t}
                id={`${uid}-arw-${t}`}
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M0 0 L10 5 L0 10 z" fill={FLOW_TYPE_META[t].color} />
              </marker>
            ))}
          </defs>

          <g
            className="arch-layer"
            style={{
              transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`,
              transition: dragging ? 'none' : 'transform 420ms cubic-bezier(0.22, 0.61, 0.36, 1)',
            }}
          >
            {/* Edges */}
            {routed.map((e) => {
              const st = edgeVisualState(e.id);
              const isSel = sel?.type === 'edge' && sel.id === e.id;
              const isFlowActive = hasFlow && st !== 'dim';
              const isCurrent = st === 'current';
              const opacity = !hasFlow ? 0.62 : st === 'current' ? 1 : st === 'past' ? 0.55 : st === 'flow' ? 0.32 : 0.14;
              return (
                <g key={e.id} className="arch-edge">
                  <path
                    d={e.d}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={16}
                    data-edge={e.id}
                    className="arch-edge-hit"
                  />
                  <path
                    d={e.d}
                    fill="none"
                    stroke={e.color}
                    strokeWidth={isCurrent || isSel ? 2.8 : isFlowActive ? 1.9 : 1.5}
                    strokeLinecap="round"
                    strokeDasharray={isCurrent ? '9 7' : e.layer === 'planned' ? '1 5' : '3 5'}
                    markerEnd={`url(#${uid}-arw-${e.type})`}
                    opacity={opacity}
                    className={cn(
                      'arch-edge-line',
                      isCurrent && 'arch-edge-active',
                      isCurrent && !playing && 'arch-edge-paused',
                      isSel && 'arch-edge-selected',
                    )}
                    data-edge-line={e.id}
                    data-edge-state={st}
                    pointerEvents="none"
                  />
                  {isCurrent ? (
                    <circle
                      r={4.5}
                      cx={0}
                      cy={0}
                      fill={e.color}
                      stroke="#ffffff"
                      strokeWidth={1.6}
                      className="arch-dot"
                      style={{
                        offsetPath: `path("${e.d}")`,
                        offsetRotate: '0deg',
                        animation: `arch-travel ${STEP_MS}ms linear infinite`,
                        animationPlayState: playing ? 'running' : 'paused',
                      }}
                      pointerEvents="none"
                    />
                  ) : null}
                  {showEdgeLabel(e) ? (
                    <text
                      x={e.lx}
                      y={e.ly}
                      textAnchor={e.anchor}
                      className="arch-edge-label"
                      fill={e.color}
                      pointerEvents="none"
                    >
                      {e.label}
                    </text>
                  ) : null}
                </g>
              );
            })}

            {/* Nodes */}
            {placed.map((n) => {
              const st = nodeVisualState(n.id);
              const isSel = sel?.type === 'node' && sel.id === n.id;
              const Icon = KIND_ICON[n.kind];
              const style = LAYER_STYLE[n.layer];
              const layerLabel = n.layer === 'implemented' ? KIND_META[n.kind].label : LAYER_META[n.layer].short;
              const dimmed = st === 'dim';
              const labelX = 50;
              const lineYs = n.lines.length === 1 ? [34] : [27, 42];
              return (
                <g
                  key={n.id}
                  data-node={n.id}
                  data-node-state={st}
                  data-layer={n.layer}
                  className={cn('arch-node', st === 'current' && 'is-current', dimmed && 'is-dim', isSel && 'is-selected')}
                  style={{ opacity: dimmed ? 0.3 : 1 }}
                  transform={`translate(${n.x} ${n.y})`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${n.short ?? n.label} — ${KIND_META[n.kind].label}${n.layer !== 'implemented' ? `, ${LAYER_META[n.layer].label}` : ''}. Select to inspect.`}
                  aria-pressed={isSel}
                  onKeyDown={(ev) => onNodeKeyDown(ev, n.id)}
                >
                  <rect x={-3} y={-3} width={NODE_W + 6} height={NODE_H + 6} rx={17} className="arch-node-ring" fill="none" />
                  <rect
                    x={0}
                    y={0}
                    width={NODE_W}
                    height={NODE_H}
                    rx={14}
                    className="arch-node-box"
                    fill={style.fill}
                    stroke={isSel ? '#141518' : style.stroke}
                    strokeWidth={isSel ? 2.4 : 1.25}
                    strokeDasharray={style.dash}
                  />
                  <rect x={12} y={17} width={30} height={30} rx={9} fill={n.layer === 'planned' ? 'rgba(28,27,25,0.05)' : 'rgba(162,126,85,0.12)'} />
                  <g transform="translate(18 23)" className="arch-node-icon" color={n.layer === 'planned' ? '#8a8478' : '#8a6a45'}>
                    <Icon width={18} height={18} aria-hidden="true" />
                  </g>
                  {n.lines.map((line, i) => (
                    <text
                      key={i}
                      x={labelX}
                      y={lineYs[i]}
                      className="arch-node-label"
                      fill={n.layer === 'planned' ? '#5c584f' : '#1c1b19'}
                    >
                      {line}
                    </text>
                  ))}
                  <text
                    x={labelX}
                    y={n.lines.length === 1 ? 52 : 56}
                    className="arch-node-caption"
                    fill={n.layer === 'planned' ? '#8a8478' : '#8a7f6c'}
                  >
                    {layerLabel.toUpperCase()}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        {narrow && !full ? (
          <p className="arch-hint" aria-hidden="true">
            Drag to pan · pinch or Ctrl + scroll to zoom · tap a node
          </p>
        ) : null}
      </div>

      {/* Narration */}
      {flow && currentStep ? (
        <div className="arch-narration" aria-live="polite" data-step={stepIndex}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="arch-eyebrow">
                {flow.name} · Step {stepIndex + 1} of {flow.steps.length}
              </p>
              <p className="mt-1 text-[15px] font-semibold leading-snug text-[#1c1b19]">{currentStep.title}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                className="arch-btn arch-btn-icon"
                onClick={() => setStep(clamp(stepIndex - 1, 0, flow.steps.length - 1))}
                disabled={stepIndex === 0}
                aria-label="Previous step"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="arch-btn arch-btn-icon"
                onClick={() => setStep(clamp(stepIndex + 1, 0, flow.steps.length - 1))}
                disabled={stepIndex >= flow.steps.length - 1}
                aria-label="Next step"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4a473f]">{currentStep.detail}</p>
          <div className="arch-steps mt-3 flex flex-wrap items-center gap-1.5">
            {flow.steps.map((s, i) => (
              <button
                key={i}
                type="button"
                className={cn('arch-step', i === stepIndex && 'is-active', i < stepIndex && 'is-past')}
                onClick={() => setStep(i)}
                aria-label={`Go to step ${i + 1}: ${s.title}`}
                aria-current={i === stepIndex ? 'step' : undefined}
                title={s.title}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="arch-idle-hint">
          Pick a flow above to animate it step by step, or tap any component to inspect its responsibilities, data and connections.
        </p>
      )}

      {/* Details + legend */}
      <div className="arch-info">
        {compact && !sel ? null : (
        <div className="arch-panel" aria-live="polite">
          {selectedNode ? (
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn('arch-layer-badge', `arch-layer-${selectedNode.layer}`)}>{LAYER_META[selectedNode.layer].label}</span>
                <span className="arch-kind-text">{KIND_META[selectedNode.kind].label}</span>
              </div>
              <h3 className="mt-2 text-[17px] font-semibold leading-snug text-[#1c1b19]">{selectedNode.label}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#4a473f]">{selectedNode.responsibility}</p>
              {selectedNode.tech.length > 0 ? (
                <div className="mt-3">
                  <p className="arch-panel-label">Technologies</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selectedNode.tech.map((t) => (
                      <span key={t} className="arch-chip">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
              {selectedNode.inputs.length > 0 || selectedNode.outputs.length > 0 ? (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="arch-panel-label">Input data</p>
                    <ul className="arch-list">
                      {selectedNode.inputs.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="arch-panel-label">Output data</p>
                    <ul className="arch-list">
                      {selectedNode.outputs.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
              {relationships.length > 0 ? (
                <div className="mt-3">
                  <p className="arch-panel-label">Relationships ({relationships.length})</p>
                  <ul className="mt-1.5 grid gap-1">
                    {relationships.map(({ edge, outgoing, peer }) => (
                      <li key={edge.id} className="flex items-stretch gap-1">
                        <button
                          type="button"
                          className="arch-rel flex-1"
                          onClick={() => selectEdge(edge.id)}
                          aria-label={`Inspect connection ${outgoing ? 'to' : 'from'} ${peer?.short ?? peer?.label ?? 'component'}`}
                        >
                          <span className="arch-dot-swatch" style={{ backgroundColor: edge.color }} aria-hidden="true" />
                          <span className="font-medium text-[#1c1b19]">
                            {outgoing ? '→' : '←'} {peer?.short ?? peer?.label ?? 'Unknown'}
                          </span>
                          <span className="text-[#8a7f6c]">
                            {FLOW_TYPE_META[edge.type].short}
                            {edge.label ? ` · ${edge.label}` : ''}
                          </span>
                        </button>
                        {peer ? (
                          <button
                            type="button"
                            className="arch-btn arch-btn-icon shrink-0"
                            onClick={() => selectNode(peer.id)}
                            aria-label={`Inspect ${peer.short ?? peer.label}`}
                            title={`Inspect ${peer.short ?? peer.label}`}
                          >
                            <LocateFixed className="size-3.5" aria-hidden="true" />
                          </button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {nodeFlows.length > 0 ? (
                <div className="mt-3">
                  <p className="arch-panel-label">Flows through this component</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {nodeFlows.map(({ flow: f, index }) => (
                      <button key={f.id} type="button" className="arch-flow-chip" onClick={() => startFlowAt(f.id, index)}>
                        <Play className="size-3" aria-hidden="true" /> {f.name}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              <div className="mt-3">
                <button type="button" className="arch-link" onClick={() => setSel(null)}>
                  Close details
                </button>
              </div>
            </div>
          ) : selectedEdge ? (
            <div>
              {(() => {
                const from = nodeMap.get(selectedEdge.from);
                const to = nodeMap.get(selectedEdge.to);
                const meta = FLOW_TYPE_META[selectedEdge.type];
                return (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="arch-layer-badge" style={{ borderColor: selectedEdge.color, color: selectedEdge.color }}>
                        {meta.label}
                      </span>
                      {selectedEdge.layer !== 'implemented' ? (
                        <span className={cn('arch-layer-badge', `arch-layer-${selectedEdge.layer}`)}>{LAYER_META[selectedEdge.layer].label}</span>
                      ) : null}
                    </div>
                    <h3 className="mt-2 text-[17px] font-semibold leading-snug text-[#1c1b19]">
                      {from?.short ?? from?.label ?? selectedEdge.from} → {to?.short ?? to?.label ?? selectedEdge.to}
                    </h3>
                    {selectedEdge.label ? <p className="mt-1.5 text-[13.5px] text-[#4a473f]">“{selectedEdge.label}”</p> : null}
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#4a473f]">{meta.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {from ? (
                        <button type="button" className="arch-flow-chip" onClick={() => selectNode(from.id)}>
                          Inspect {from.short ?? from.label}
                        </button>
                      ) : null}
                      {to ? (
                        <button type="button" className="arch-flow-chip" onClick={() => selectNode(to.id)}>
                          Inspect {to.short ?? to.label}
                        </button>
                      ) : null}
                    </div>
                    {edgeFlows.length > 0 ? (
                      <div className="mt-3">
                        <p className="arch-panel-label">Flows using this connection</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {edgeFlows.map(({ flow: f, index }) => (
                            <button key={f.id} type="button" className="arch-flow-chip" onClick={() => startFlowAt(f.id, index)}>
                              <Play className="size-3" aria-hidden="true" /> {f.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    <div className="mt-3">
                      <button type="button" className="arch-link" onClick={() => setSel(null)}>
                        Close details
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          ) : (
            <div>
              <h3 className="text-[15px] font-semibold text-[#1c1b19]">{data.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4a473f]">{data.summary}</p>
              <p className="arch-panel-label mt-3">Flows in this diagram</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {data.flows.map((f: ArchFlow) => (
                  <button key={f.id} type="button" className="arch-flow-chip" onClick={() => startFlow(f.id)}>
                    <Play className="size-3" aria-hidden="true" /> {f.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        )}

        {compact ? (
          <details className="arch-legend arch-legend-compact">
            <summary className="arch-legend-summary">Legend — flow types &amp; component layers</summary>
            <div className="arch-legend-inner">
          <div>
            <p className="arch-panel-label">Flow types in this diagram</p>
            <ul className="mt-1.5 grid gap-1.5">
              {edgeTypes.map((t: FlowType) => (
                <li key={t} className="flex items-start gap-2 text-[12.5px] leading-snug text-[#4a473f]">
                  <span className="arch-dot-swatch mt-1" style={{ backgroundColor: FLOW_TYPE_META[t].color }} aria-hidden="true" />
                  <span>
                    <span className="font-medium text-[#1c1b19]">{FLOW_TYPE_META[t].label}</span> — {FLOW_TYPE_META[t].description}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="arch-panel-label">Component layers</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] text-[#4a473f]">
              {(Object.keys(LAYER_META) as ArchLayer[])
                .filter((l) => layerCounts[l] > 0)
                .map((l) => (
                  <li key={l} className="flex items-center gap-1.5" title={LAYER_META[l].description}>
                    <span
                      className="arch-swatch"
                      style={{
                        backgroundColor: LAYER_STYLE[l].fill,
                        borderColor: LAYER_STYLE[l].stroke,
                        borderStyle: l === 'implemented' || l === 'external' ? 'solid' : 'dashed',
                      }}
                      aria-hidden="true"
                    />
                    <span>
                      {LAYER_META[l].label} <span className="text-[#8a7f6c]">({layerCounts[l]})</span>
                    </span>
                  </li>
                ))}
            </ul>
          </div>
            </div>
          </details>
        ) : (
          <div className="arch-legend">{legendBody}</div>
        )}
      </div>

      {!hideNotes && data.notes && data.notes.length > 0 ? (
        <ul className="arch-notes">
          {data.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
