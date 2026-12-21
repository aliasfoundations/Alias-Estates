import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  MousePointer2,
  Hand,
  PenTool,
  Pencil,
  Brush,
  Highlighter,
  Eraser,
  Type,
  StickyNote,
  Image as ImageIcon,
  Square,
  Circle,
  Triangle,
  Diamond,
  Star,
  Minus,
  ArrowUpRight,
  Undo2,
  Redo2,
  Trash2,
  Download,
  ZoomIn,
  ZoomOut,
  ChevronDown,
  Copy,
  LocateFixed,
  Save,
  LayoutDashboard,
  Lock,
  Unlock,
  Link2,
} from 'lucide-react';

const STORAGE_KEY = 'alias_miro_board_v1';

const COLORS = ['#111827', '#FF184C', '#2563EB', '#10B981', '#F59E0B', '#7C3AED'];
const PICKER_SWATCHES = [
  '#111827', '#FFFFFF', '#FF184C', '#2563EB', '#10B981', '#F59E0B',
  '#7C3AED', '#EC4899', '#FEF08A', '#BFDBFE', '#BBF7D0', '#FBCFE8',
];
const STICKY_COLORS = ['#FEF08A', '#FBCFE8', '#BFDBFE', '#BBF7D0'];
const STROKE_WIDTHS = [2, 4, 8, 14];
const FONT_SIZES = [14, 18, 24, 32, 48, 64];

const BRUSH_TYPES = [
  { id: 'pen', label: 'Pen', icon: PenTool },
  { id: 'pencil', label: 'Pencil', icon: Pencil },
  { id: 'sketch', label: 'Sketch', icon: Brush },
  { id: 'highlighter', label: 'Marker', icon: Highlighter },
];

const SHAPE_TYPES = [
  { id: 'rect', label: 'Rectangle', icon: Square },
  { id: 'roundRect', label: 'Rounded Box', icon: Square },
  { id: 'circle', label: 'Circle', icon: Circle },
  { id: 'triangle', label: 'Triangle', icon: Triangle },
  { id: 'diamond', label: 'Diamond', icon: Diamond },
  { id: 'star', label: 'Star', icon: Star },
  { id: 'line', label: 'Line', icon: Minus },
  { id: 'arrow', label: 'Arrow', icon: ArrowUpRight },
];

function drawSmoothStroke(ctx, stroke) {
  const pts = stroke.points;
  if (!pts || pts.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (stroke.tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.lineWidth = stroke.width * 2.5;
    traceSmoothPath(ctx, pts);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (stroke.tool === 'highlighter') {
    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width * 3.2;
    traceSmoothPath(ctx, pts);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (stroke.tool === 'pencil') {
    // Textured graphite pencil look: slightly translucent + fine grain pass
    ctx.strokeStyle = stroke.color;
    ctx.globalAlpha = 0.68;
    ctx.lineWidth = Math.max(1.5, stroke.width * 0.85);
    traceSmoothPath(ctx, pts);
    ctx.stroke();

    ctx.globalAlpha = 0.32;
    ctx.lineWidth = Math.max(1, stroke.width * 0.45);
    ctx.setLineDash([1.5, 2.5]);
    traceSmoothPath(ctx, pts, 0.8, -0.6);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (stroke.tool === 'sketch') {
    // Artistic multi-pass sketch stroke
    ctx.strokeStyle = stroke.color;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = Math.max(1.5, stroke.width * 0.75);
    traceSmoothPath(ctx, pts);
    ctx.stroke();

    ctx.globalAlpha = 0.4;
    ctx.lineWidth = Math.max(1, stroke.width * 0.55);
    traceSmoothPath(ctx, pts, 1.8, -1.4);
    ctx.stroke();

    ctx.globalAlpha = 0.25;
    traceSmoothPath(ctx, pts, -1.5, 1.5);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Crisp Pen (default solid ink)
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  traceSmoothPath(ctx, pts);
  ctx.stroke();
  ctx.restore();
}

function traceSmoothPath(ctx, pts, offsetX = 0, offsetY = 0) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x + offsetX, pts[0].y + offsetY);
  if (pts.length === 1) {
    ctx.lineTo(pts[0].x + offsetX + 0.1, pts[0].y + offsetY + 0.1);
  } else {
    for (let i = 1; i < pts.length - 1; i++) {
      const midX = (pts[i].x + pts[i + 1].x) / 2 + offsetX;
      const midY = (pts[i].y + pts[i + 1].y) / 2 + offsetY;
      ctx.quadraticCurveTo(pts[i].x + offsetX, pts[i].y + offsetY, midX, midY);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x + offsetX, last.y + offsetY);
  }
}

function getStarPoints(w, h) {
  const cx = w / 2;
  const cy = h / 2;
  const outerR = Math.min(w, h) / 2 - 4;
  const innerR = outerR * 0.44;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    pts.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
  }
  return pts;
}

function getDashArray(lineStyle, sw = 3) {
  if (lineStyle === 'dashed') return [Math.max(8, sw * 2.8), Math.max(6, sw * 2)];
  if (lineStyle === 'dotted') return [0.5, Math.max(6, sw * 2.2)];
  return null;
}

function getConnectorGeometry(fromItem, toItem) {
  const fw = fromItem.w || 160;
  const fh = fromItem.h || 100;
  const tw = toItem.w || 160;
  const th = toItem.h || 100;
  const fc = { x: fromItem.x + fw / 2, y: fromItem.y + fh / 2 };
  const tc = { x: toItem.x + tw / 2, y: toItem.y + th / 2 };
  const dx = tc.x - fc.x;
  const dy = tc.y - fc.y;

  let start;
  let end;
  if (Math.abs(dx) >= Math.abs(dy)) {
    start = { x: dx >= 0 ? fromItem.x + fw : fromItem.x, y: fc.y };
    end = { x: dx >= 0 ? toItem.x : toItem.x + tw, y: tc.y };
  } else {
    start = { x: fc.x, y: dy >= 0 ? fromItem.y + fh : fromItem.y };
    end = { x: tc.x, y: dy >= 0 ? toItem.y : toItem.y + th };
  }

  const pad = 16;
  const minX = Math.min(start.x, end.x) - pad;
  const minY = Math.min(start.y, end.y) - pad;
  const w = Math.max(32, Math.abs(end.x - start.x) + pad * 2);
  const h = Math.max(32, Math.abs(end.y - start.y) + pad * 2);

  return {
    x: minX,
    y: minY,
    w,
    h,
    p1: { x: start.x - minX, y: start.y - minY },
    p2: { x: end.x - minX, y: end.y - minY },
  };
}

function ShapeSvg({ item }) {
  const w = Math.max(20, item.w);
  const h = Math.max(20, item.h);
  const sw = item.strokeWidth || 3;
  const pad = sw + 2;
  const stroke = item.color || '#111827';
  const fill = item.fill || 'transparent';
  const dash = getDashArray(item.lineStyle, sw);
  const dashStr = dash ? dash.join(',') : undefined;

  const lx1 = item.p1 ? item.p1.x : pad;
  const ly1 = item.p1 ? item.p1.y : item.shapeType === 'arrow' ? h - pad : h / 2;
  const lx2 = item.p2 ? item.p2.x : w - pad;
  const ly2 = item.p2 ? item.p2.y : item.shapeType === 'arrow' ? pad : h / 2;
  const ang = Math.atan2(ly2 - ly1, lx2 - lx1);
  const headLen = Math.max(11, sw * 3.2);
  const ax1 = lx2 - headLen * Math.cos(ang - Math.PI / 6);
  const ay1 = ly2 - headLen * Math.sin(ang - Math.PI / 6);
  const ax2 = lx2 - headLen * Math.cos(ang + Math.PI / 6);
  const ay2 = ly2 - headLen * Math.sin(ang + Math.PI / 6);

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      {item.shapeType === 'rect' && (
        <rect
          x={pad}
          y={pad}
          width={Math.max(4, w - pad * 2)}
          height={Math.max(4, h - pad * 2)}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeDasharray={dashStr}
          strokeLinecap="round"
        />
      )}
      {item.shapeType === 'roundRect' && (
        <rect
          x={pad}
          y={pad}
          rx={14}
          ry={14}
          width={Math.max(4, w - pad * 2)}
          height={Math.max(4, h - pad * 2)}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeDasharray={dashStr}
          strokeLinecap="round"
        />
      )}
      {item.shapeType === 'circle' && (
        <ellipse
          cx={w / 2}
          cy={h / 2}
          rx={Math.max(2, w / 2 - pad)}
          ry={Math.max(2, h / 2 - pad)}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeDasharray={dashStr}
          strokeLinecap="round"
        />
      )}
      {item.shapeType === 'triangle' && (
        <polygon
          points={`${w / 2},${pad} ${w - pad},${h - pad} ${pad},${h - pad}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinejoin="round"
          strokeDasharray={dashStr}
          strokeLinecap="round"
        />
      )}
      {item.shapeType === 'diamond' && (
        <polygon
          points={`${w / 2},${pad} ${w - pad},${h / 2} ${w / 2},${h - pad} ${pad},${h / 2}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinejoin="round"
          strokeDasharray={dashStr}
          strokeLinecap="round"
        />
      )}
      {item.shapeType === 'star' && (
        <polygon
          points={getStarPoints(w, h)
            .map(([px, py]) => `${px},${py}`)
            .join(' ')}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinejoin="round"
          strokeDasharray={dashStr}
          strokeLinecap="round"
        />
      )}
      {item.shapeType === 'line' && (
        <line
          x1={lx1}
          y1={ly1}
          x2={lx2}
          y2={ly2}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={dashStr}
        />
      )}
      {item.shapeType === 'arrow' && (
        <g stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} strokeDasharray={dashStr} />
          <polyline points={`${ax1},${ay1} ${lx2},${ly2} ${ax2},${ay2}`} />
        </g>
      )}
    </svg>
  );
}

function drawShapeToCanvas(ctx, item) {
  const { x, y, w, h, shapeType, color, strokeWidth: sw = 3, fill = 'transparent', lineStyle } = item;
  const pad = sw + 2;
  const dash = getDashArray(lineStyle, sw);
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color || '#111827';
  ctx.lineWidth = sw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.fillStyle = fill;
  if (dash) ctx.setLineDash(dash);

  if (shapeType === 'rect') {
    if (fill !== 'transparent') ctx.fillRect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
  } else if (shapeType === 'roundRect') {
    ctx.beginPath();
    ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, 14);
    if (fill !== 'transparent') ctx.fill();
    ctx.stroke();
  } else if (shapeType === 'circle') {
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, Math.max(2, w / 2 - pad), Math.max(2, h / 2 - pad), 0, 0, Math.PI * 2);
    if (fill !== 'transparent') ctx.fill();
    ctx.stroke();
  } else if (shapeType === 'triangle') {
    ctx.beginPath();
    ctx.moveTo(w / 2, pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.lineTo(pad, h - pad);
    ctx.closePath();
    if (fill !== 'transparent') ctx.fill();
    ctx.stroke();
  } else if (shapeType === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(w / 2, pad);
    ctx.lineTo(w - pad, h / 2);
    ctx.lineTo(w / 2, h - pad);
    ctx.lineTo(pad, h / 2);
    ctx.closePath();
    if (fill !== 'transparent') ctx.fill();
    ctx.stroke();
  } else if (shapeType === 'star') {
    const pts = getStarPoints(w, h);
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    if (fill !== 'transparent') ctx.fill();
    ctx.stroke();
  } else if (shapeType === 'line') {
    const lx1 = item.p1 ? item.p1.x : pad;
    const ly1 = item.p1 ? item.p1.y : h / 2;
    const lx2 = item.p2 ? item.p2.x : w - pad;
    const ly2 = item.p2 ? item.p2.y : h / 2;
    ctx.beginPath();
    ctx.moveTo(lx1, ly1);
    ctx.lineTo(lx2, ly2);
    ctx.stroke();
  } else if (shapeType === 'arrow') {
    const lx1 = item.p1 ? item.p1.x : pad;
    const ly1 = item.p1 ? item.p1.y : h - pad;
    const lx2 = item.p2 ? item.p2.x : w - pad;
    const ly2 = item.p2 ? item.p2.y : pad;
    const ang = Math.atan2(ly2 - ly1, lx2 - lx1);
    const headLen = Math.max(11, sw * 3.2);
    ctx.beginPath();
    ctx.moveTo(lx1, ly1);
    ctx.lineTo(lx2, ly2);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(lx2 - headLen * Math.cos(ang - Math.PI / 6), ly2 - headLen * Math.sin(ang - Math.PI / 6));
    ctx.lineTo(lx2, ly2);
    ctx.lineTo(lx2 - headLen * Math.cos(ang + Math.PI / 6), ly2 - headLen * Math.sin(ang + Math.PI / 6));
    ctx.stroke();
  }
  ctx.restore();
}

export default function BoardPage() {
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const [tool, setTool] = useState('pen');
  const [brushType, setBrushType] = useState('pen');
  const [shapeType, setShapeType] = useState('rect');
  const [lineStyle, setLineStyle] = useState('solid');
  const [connectFromId, setConnectFromId] = useState(null);
  const [brushMenuOpen, setBrushMenuOpen] = useState(false);
  const [shapeMenuOpen, setShapeMenuOpen] = useState(false);
  const [colorPickerTarget, setColorPickerTarget] = useState(null); // 'global' | 'shape-stroke' | 'shape-fill'

  const [color, setColor] = useState('#111827');
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [fontSize, setFontSize] = useState(24);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const [strokes, setStrokes] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Array.isArray(saved.strokes) ? saved.strokes : [];
    } catch {
      return [];
    }
  });

  const [items, setItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Array.isArray(saved.items) ? saved.items : [];
    } catch {
      return [];
    }
  });

  const [draftShape, setDraftShape] = useState(null);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [editingItemId, setEditingItemId] = useState(null);
  const [isPanning, setIsPanning] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [boardId, setBoardId] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
  });
  const [boardTitle, setBoardTitle] = useState('Strategy Board');
  const [isEditable, setIsEditable] = useState(true);
  const [saveEditable, setSaveEditable] = useState(true);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveScope, setSaveScope] = useState('all'); // 'all' | 'selected_or_view'
  const [saveAsNew, setSaveAsNew] = useState(false);
  const [savingBoard, setSavingBoard] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');

  const isLocked = Boolean(boardId && !isEditable);

  // Load saved board if ?id= is present in URL
  useEffect(() => {
    if (!boardId) return;
    fetch(`/api/crm/admin/boards/${boardId}`, { credentials: 'include' })
      .then((res) => {
        if (res.status === 401 || res.status === 403) {
          setSaveNotice('Sign in at /crm-admin to load this saved board');
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (data?.board) {
          setBoardTitle(data.board.title || 'Strategy Board');
          const editable = data.board.is_editable !== false;
          setIsEditable(editable);
          setSaveEditable(editable);
          if (!editable) setTool('hand');
          setStrokes(Array.isArray(data.board.strokes) ? data.board.strokes : []);
          setItems(Array.isArray(data.board.items) ? data.board.items : []);
        }
      })
      .catch(() => {});
  }, [boardId]);

  const getFilteredSavePayload = () => {
    if (saveScope === 'all') {
      return { strokes, items };
    }
    if (selectedItemId) {
      const sel = items.filter((it) => it.id === selectedItemId);
      const item = sel[0];
      const filteredStrokes = item
        ? strokes.filter((s) =>
            s.points.some(
              (p) =>
                p.x >= item.x - 40 &&
                p.x <= item.x + (item.w || 220) + 40 &&
                p.y >= item.y - 40 &&
                p.y <= item.y + (item.h || 100) + 40
            )
          )
        : [];
      return { strokes: filteredStrokes, items: sel };
    }
    // Current viewport bounds in world coordinates
    const vLeft = -pan.x / zoom;
    const vTop = -pan.y / zoom;
    const vRight = (window.innerWidth - pan.x) / zoom;
    const vBottom = (window.innerHeight - pan.y) / zoom;

    const visibleItems = items.filter((it) => {
      const r = it.x + (it.w || 220);
      const b = it.y + (it.h || 80);
      return r >= vLeft && it.x <= vRight && b >= vTop && it.y <= vBottom;
    });
    const visibleStrokes = strokes.filter((s) =>
      s.points.some((p) => p.x >= vLeft && p.x <= vRight && p.y >= vTop && p.y <= vBottom)
    );
    return { strokes: visibleStrokes, items: visibleItems };
  };

  const handleSaveToAdmin = async (e) => {
    if (e) e.preventDefault();
    setSavingBoard(true);
    setSaveNotice('');
    try {
      const payload = getFilteredSavePayload();
      const usePut = boardId && !saveAsNew && !isLocked;
      const url = usePut ? `/api/crm/admin/boards/${boardId}` : '/api/crm/admin/boards';
      const method = usePut ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: boardTitle.trim() || 'Untitled Strategy Board',
          strokes: payload.strokes,
          items: payload.items,
          is_editable: saveEditable,
        }),
      });
      if (res.status === 401 || res.status === 403) {
        const errData = await res.json().catch(() => ({}));
        setSaveNotice(errData.error || 'Sign in at /crm-admin first to save');
        setTimeout(() => setSaveNotice(''), 3500);
        return;
      }
      const data = await res.json();
      if (data?.board?.id) {
        setBoardId(data.board.id);
        setIsEditable(data.board.is_editable !== false);
        if (data.board.is_editable === false) setTool('hand');
        const nextUrl = `${window.location.pathname}?id=${data.board.id}`;
        window.history.replaceState({}, '', nextUrl);
        setSaveModalOpen(false);
        setSaveAsNew(false);
        setSaveNotice(`Saved "${data.board.title}"!`);
        setTimeout(() => setSaveNotice(''), 2500);
      }
    } catch {
      setSaveNotice('Failed to save');
      setTimeout(() => setSaveNotice(''), 2500);
    } finally {
      setSavingBoard(false);
    }
  };

  const historyRef = useRef({ past: [], future: [] });
  const activeStrokeRef = useRef(null);
  const shapeStartRef = useRef(null);
  const panStartRef = useRef(null);
  const itemDragRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ strokes, items }));
    } catch {}
  }, [strokes, items]);

  const pushHistory = useCallback((prevStrokes, prevItems) => {
    historyRef.current.past.push({ strokes: prevStrokes, items: prevItems });
    if (historyRef.current.past.length > 40) historyRef.current.past.shift();
    historyRef.current.future = [];
  }, []);

  const handleUndo = useCallback(() => {
    const prev = historyRef.current.past.pop();
    if (!prev) return;
    historyRef.current.future.push({ strokes, items });
    setStrokes(prev.strokes);
    setItems(prev.items);
  }, [strokes, items]);

  const handleRedo = useCallback(() => {
    const next = historyRef.current.future.pop();
    if (!next) return;
    historyRef.current.past.push({ strokes, items });
    setStrokes(next.strokes);
    setItems(next.items);
  }, [strokes, items]);

  const deleteSelectedItem = useCallback(() => {
    if (!selectedItemId) return;
    pushHistory(strokes, items);
    setItems((prev) => prev.filter((it) => it.id !== selectedItemId));
    setSelectedItemId(null);
  }, [selectedItemId, strokes, items, pushHistory]);

  const duplicateSelectedItem = useCallback(() => {
    const found = items.find((it) => it.id === selectedItemId);
    if (!found) return;
    pushHistory(strokes, items);
    const id = `${found.kind}-${Date.now()}`;
    setItems((prev) => [...prev, { ...found, id, x: found.x + 24, y: found.y + 24 }]);
    setSelectedItemId(id);
  }, [selectedItemId, items, strokes, pushHistory]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (editingItemId || isLocked) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedItemId) {
        e.preventDefault();
        duplicateSelectedItem();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedItemId) {
        deleteSelectedItem();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingItemId, isLocked, selectedItemId, handleUndo, handleRedo, deleteSelectedItem, duplicateSelectedItem]);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, pan.x * dpr, pan.y * dpr);
    for (const s of strokes) {
      drawSmoothStroke(ctx, s);
    }
    if (activeStrokeRef.current) {
      drawSmoothStroke(ctx, activeStrokeRef.current);
    }
  }, [strokes, zoom, pan]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  useEffect(() => {
    const onResize = () => renderCanvas();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [renderCanvas]);

  const toWorld = (clientX, clientY) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
    };
  };

  const addImageFromFile = useCallback(
    (file, dropPos = null) => {
      if (!file || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new window.Image();
        img.onload = () => {
          const maxW = 640;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const center = dropPos || toWorld(window.innerWidth / 2, window.innerHeight / 2);
          pushHistory(strokes, items);
          const id = `img-${Date.now()}`;
          setItems((prev) => [
            ...prev,
            {
              id,
              kind: 'image',
              x: center.x - w / 2,
              y: center.y - h / 2,
              w,
              h,
              src: reader.result,
            },
          ]);
          setSelectedItemId(id);
          setTool('select');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    },
    [items, strokes, pan, zoom, pushHistory]
  );

  useEffect(() => {
    const onPaste = (e) => {
      if (isLocked) return;
      const file = Array.from(e.clipboardData?.files || []).find((f) =>
        f.type.startsWith('image/')
      );
      if (file) addImageFromFile(file);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [addImageFromFile, isLocked]);

  const handleCanvasPointerDown = (e) => {
    if (e.button === 1) {
      e.preventDefault();
      setIsPanning(true);
      panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
      return;
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    setSelectedItemId(null);
    setEditingItemId(null);
    setBrushMenuOpen(false);
    setShapeMenuOpen(false);
    setColorPickerTarget(null);

    if (tool === 'hand' || isLocked) {
      panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
      return;
    }

    const pt = toWorld(e.clientX, e.clientY);

    if (tool === 'text') {
      pushHistory(strokes, items);
      const id = `txt-${Date.now()}`;
      setItems((prev) => [
        ...prev,
        {
          id,
          kind: 'text',
          x: pt.x,
          y: pt.y,
          w: 280,
          color,
          fontSize,
          fontFamily: 'helvetica',
          text: 'Type here (*highlight*)',
        },
      ]);
      setSelectedItemId(id);
      setEditingItemId(id);
      setTool('select');
      return;
    }

    if (tool === 'sticky') {
      pushHistory(strokes, items);
      const id = `stk-${Date.now()}`;
      const stickyColor = STICKY_COLORS[items.length % STICKY_COLORS.length];
      setItems((prev) => [
        ...prev,
        { id, kind: 'sticky', x: pt.x - 90, y: pt.y - 90, w: 180, h: 180, color: stickyColor, text: 'Note...' },
      ]);
      setSelectedItemId(id);
      setEditingItemId(id);
      setTool('select');
      return;
    }

    if (tool === 'shape') {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      shapeStartRef.current = pt;
      const isLineOrArrow = shapeType === 'line' || shapeType === 'arrow';
      setDraftShape({
        id: `shp-${Date.now()}`,
        kind: 'shape',
        shapeType,
        x: pt.x,
        y: pt.y,
        w: 10,
        h: 10,
        color,
        strokeWidth: Math.max(2, strokeWidth),
        fill: 'transparent',
        lineStyle,
        ...(isLineOrArrow ? { p1: { x: 0, y: 0 }, p2: { x: 10, y: 0 } } : {}),
      });
      return;
    }

    if (['pen', 'pencil', 'sketch', 'highlighter', 'eraser'].includes(tool)) {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      activeStrokeRef.current = {
        id: `str-${Date.now()}`,
        tool,
        color,
        width: strokeWidth,
        points: [pt],
      };
      renderCanvas();
    }
  };

  const handleCanvasPointerMove = (e) => {
    if (panStartRef.current) {
      setPan({ x: e.clientX - panStartRef.current.x, y: e.clientY - panStartRef.current.y });
      return;
    }
    const pt = toWorld(e.clientX, e.clientY);

    if (shapeStartRef.current && draftShape) {
      const start = shapeStartRef.current;
      let endPt = { ...pt };
      const isLineOrArrow = draftShape.shapeType === 'line' || draftShape.shapeType === 'arrow';

      if (e.shiftKey) {
        if (isLineOrArrow) {
          const dx = endPt.x - start.x;
          const dy = endPt.y - start.y;
          const angle = Math.atan2(dy, dx);
          const snapped = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
          const dist = Math.hypot(dx, dy);
          endPt = {
            x: start.x + Math.cos(snapped) * dist,
            y: start.y + Math.sin(snapped) * dist,
          };
        } else {
          const side = Math.max(24, Math.max(Math.abs(endPt.x - start.x), Math.abs(endPt.y - start.y)));
          endPt = {
            x: endPt.x < start.x ? start.x - side : start.x + side,
            y: endPt.y < start.y ? start.y - side : start.y + side,
          };
        }
      }

      if (isLineOrArrow) {
        const pad = 16;
        const minX = Math.min(start.x, endPt.x) - pad;
        const minY = Math.min(start.y, endPt.y) - pad;
        const w = Math.max(32, Math.abs(endPt.x - start.x) + pad * 2);
        const h = Math.max(32, Math.abs(endPt.y - start.y) + pad * 2);
        setDraftShape({
          ...draftShape,
          x: minX,
          y: minY,
          w,
          h,
          p1: { x: start.x - minX, y: start.y - minY },
          p2: { x: endPt.x - minX, y: endPt.y - minY },
          _startWorld: start,
          _endWorld: endPt,
        });
        return;
      }

      const x = Math.min(start.x, endPt.x);
      const y = Math.min(start.y, endPt.y);
      const w = Math.max(24, Math.abs(endPt.x - start.x));
      const h = Math.max(24, Math.abs(endPt.y - start.y));
      setDraftShape({ ...draftShape, x, y, w, h, _shift: e.shiftKey });
      return;
    }

    if (!activeStrokeRef.current) return;
    activeStrokeRef.current.points.push(pt);
    renderCanvas();
  };

  const handleCanvasPointerUp = () => {
    if (panStartRef.current) {
      panStartRef.current = null;
      return;
    }
    if (shapeStartRef.current && draftShape) {
      shapeStartRef.current = null;
      const { _startWorld, _endWorld, _shift, ...cleanDraft } = draftShape;
      let finalShape =
        cleanDraft.w < 30 && cleanDraft.h < 30
          ? {
              ...cleanDraft,
              w: 140,
              h: _shift ? 140 : 110,
              ...(cleanDraft.shapeType === 'line' || cleanDraft.shapeType === 'arrow'
                ? { p1: { x: 16, y: 55 }, p2: { x: 124, y: 55 } }
                : {}),
            }
          : cleanDraft;

      // Auto-connect if line/arrow starts on one shape and ends on another
      if (
        (finalShape.shapeType === 'line' || finalShape.shapeType === 'arrow') &&
        _startWorld &&
        _endWorld
      ) {
        const hitItem = (pt) =>
          items.find(
            (it) =>
              it.shapeType !== 'line' &&
              it.shapeType !== 'arrow' &&
              pt.x >= it.x - 14 &&
              pt.x <= it.x + (it.w || 160) + 14 &&
              pt.y >= it.y - 14 &&
              pt.y <= it.y + (it.h || 100) + 14
          );
        const fromIt = hitItem(_startWorld);
        const toIt = hitItem(_endWorld);
        if (fromIt && toIt && fromIt.id !== toIt.id) {
          finalShape = {
            ...finalShape,
            fromId: fromIt.id,
            toId: toIt.id,
            ...getConnectorGeometry(fromIt, toIt),
          };
        }
      }

      setDraftShape(null);
      pushHistory(strokes, items);
      setItems((prev) => [...prev, finalShape]);
      setSelectedItemId(finalShape.id);
      setTool('select');
      return;
    }
    if (activeStrokeRef.current) {
      const finished = activeStrokeRef.current;
      activeStrokeRef.current = null;
      pushHistory(strokes, items);
      setStrokes((prev) => [...prev, finished]);
    }
  };

  const startItemDrag = (e, item, mode = 'move') => {
    if (isLocked) return;
    e.stopPropagation();

    if (
      connectFromId &&
      mode === 'move' &&
      item.id !== connectFromId &&
      item.shapeType !== 'line' &&
      item.shapeType !== 'arrow'
    ) {
      const fromIt = items.find((x) => x.id === connectFromId);
      if (fromIt) {
        const geom = getConnectorGeometry(fromIt, item);
        const connId = `shp-${Date.now()}`;
        const connector = {
          id: connId,
          kind: 'shape',
          shapeType: shapeType === 'line' ? 'line' : 'arrow',
          color,
          strokeWidth: Math.max(2, strokeWidth),
          fill: 'transparent',
          lineStyle,
          fromId: fromIt.id,
          toId: item.id,
          ...geom,
        };
        pushHistory(strokes, items);
        setItems((prev) => [...prev, connector]);
        setSelectedItemId(connId);
      }
      setConnectFromId(null);
      return;
    }

    setSelectedItemId(item.id);
    if (tool !== 'select') setTool('select');
    const startPt = toWorld(e.clientX, e.clientY);
    itemDragRef.current = {
      id: item.id,
      mode,
      startPt,
      origX: item.x,
      origY: item.y,
      origW: item.w || 200,
      origH: item.h || 200,
      origFontSize: item.fontSize || 24,
    };
  };

  useEffect(() => {
    const onMove = (e) => {
      if (panStartRef.current) {
        setPan({ x: e.clientX - panStartRef.current.x, y: e.clientY - panStartRef.current.y });
        return;
      }
      const drag = itemDragRef.current;
      if (!drag) return;
      const pt = toWorld(e.clientX, e.clientY);
      const dx = pt.x - drag.startPt.x;
      const dy = pt.y - drag.startPt.y;
      setItems((prev) => {
        const next = prev.map((it) => {
          if (it.id !== drag.id) return it;
          if (drag.mode === 'resize-x') {
            return {
              ...it,
              w: Math.max(40, drag.origW + dx),
            };
          }
          if (drag.mode === 'resize') {
            if (it.kind === 'text') {
              const nextW = Math.max(40, drag.origW + dx);
              const scale = nextW / Math.max(40, drag.origW);
              const nextFont = Math.max(10, Math.min(200, Math.round((drag.origFontSize || 24) * scale)));
              return { ...it, w: nextW, fontSize: nextFont };
            }
            if (it.kind === 'image' && drag.origH) {
              const ratio = drag.origW / drag.origH;
              const nextW = Math.max(40, drag.origW + dx);
              return {
                ...it,
                w: nextW,
                h: Math.round(nextW / ratio),
              };
            }
            if (e.shiftKey && it.kind === 'shape' && it.shapeType !== 'line' && it.shapeType !== 'arrow') {
              const side = Math.max(40, Math.max(drag.origW + dx, drag.origH + dy));
              return { ...it, w: side, h: side };
            }
            return {
              ...it,
              w: Math.max(40, drag.origW + dx),
              h: it.h ? Math.max(40, drag.origH + dy) : it.h,
            };
          }
          return { ...it, x: drag.origX + dx, y: drag.origY + dy };
        });

        // Recompute any dynamic connectors linked to the moved/resized item
        const byId = new Map(next.map((x) => [x.id, x]));
        return next.map((it) => {
          if (it.fromId && it.toId && (it.fromId === drag.id || it.toId === drag.id)) {
            const fromIt = byId.get(it.fromId);
            const toIt = byId.get(it.toId);
            if (fromIt && toIt) {
              return { ...it, ...getConnectorGeometry(fromIt, toIt) };
            }
          }
          return it;
        });
      });
    };
    const onUp = () => {
      panStartRef.current = null;
      itemDragRef.current = null;
      setIsPanning(false);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  });

  const handleDownloadImage = async () => {
    setExporting(true);
    try {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const s of strokes) {
        for (const p of s.points) {
          minX = Math.min(minX, p.x - 20);
          minY = Math.min(minY, p.y - 20);
          maxX = Math.max(maxX, p.x + 20);
          maxY = Math.max(maxY, p.y + 20);
        }
      }
      for (const it of items) {
        minX = Math.min(minX, it.x);
        minY = Math.min(minY, it.y);
        maxX = Math.max(maxX, it.x + (it.w || 220));
        maxY = Math.max(maxY, it.y + (it.h || 80));
      }

      if (!Number.isFinite(minX)) {
        minX = 0;
        minY = 0;
        maxX = 1280;
        maxY = 720;
      }

      const pad = 60;
      minX -= pad;
      minY -= pad;
      maxX += pad;
      maxY += pad;

      const contentW = Math.max(400, Math.ceil(maxX - minX));
      const contentH = Math.max(300, Math.ceil(maxY - minY));
      const width = Math.round(contentW * zoom);
      const height = Math.round(contentH * zoom);

      const out = document.createElement('canvas');
      const scale = Math.min(4, Math.max(2, Math.round(window.devicePixelRatio || 2), zoom < 1 ? Math.ceil(2 / zoom) : 2));
      out.width = width * scale;
      out.height = height * scale;
      const ctx = out.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.scale(scale, scale);

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#E5E7EB';
      for (let gx = 0; gx < width; gx += 24) {
        for (let gy = 0; gy < height; gy += 24) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.save();
      ctx.scale(zoom, zoom);
      ctx.translate(-minX, -minY);

      for (const it of items) {
        if (it.kind === 'image') {
          await new Promise((resolve) => {
            const img = new window.Image();
            img.onload = () => {
              ctx.drawImage(img, it.x, it.y, it.w, it.h);
              resolve();
            };
            img.onerror = resolve;
            img.src = it.src;
          });
        } else if (it.kind === 'shape') {
          drawShapeToCanvas(ctx, it);
        } else if (it.kind === 'sticky') {
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.10)';
          ctx.shadowBlur = 12;
          ctx.shadowOffsetY = 4;
          ctx.fillStyle = it.color;
          ctx.fillRect(it.x, it.y, it.w, it.h);
          ctx.restore();
          ctx.fillStyle = '#111827';
          ctx.font = '15px sans-serif';
          wrapCanvasText(ctx, it.text || '', it.x + 14, it.y + 28, it.w - 28, 20);
        } else if (it.kind === 'text') {
          drawRichBoardText(ctx, it);
        }
      }

      for (const s of strokes) {
        drawSmoothStroke(ctx, s);
      }

      ctx.restore();

      const link = document.createElement('a');
      link.download = `alias-board-${new Date().toISOString().slice(0, 10)}.png`;
      link.href = out.toDataURL('image/png');
      link.click();
    } finally {
      setExporting(false);
    }
  };

  const handleClear = () => {
    pushHistory(strokes, items);
    setStrokes([]);
    setItems([]);
    setSelectedItemId(null);
  };

  const handleCenterWorkspace = () => {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const s of strokes) {
      for (const p of s.points) {
        minX = Math.min(minX, p.x);
        minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x);
        maxY = Math.max(maxY, p.y);
      }
    }
    for (const it of items) {
      minX = Math.min(minX, it.x);
      minY = Math.min(minY, it.y);
      maxX = Math.max(maxX, it.x + (it.w || 220));
      maxY = Math.max(maxY, it.y + (it.h || 80));
    }

    if (!Number.isFinite(minX)) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }

    const contentW = Math.max(200, maxX - minX);
    const contentH = Math.max(200, maxY - minY);
    const pad = 160;
    const fitZoom = Math.min(
      1,
      Math.max(
        0.35,
        Math.min(
          (window.innerWidth - pad) / contentW,
          (window.innerHeight - pad) / contentH
        )
      )
    );
    const nextZoom = Number(fitZoom.toFixed(2));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    setZoom(nextZoom);
    setPan({
      x: window.innerWidth / 2 - cx * nextZoom,
      y: window.innerHeight / 2 - cy * nextZoom,
    });
  };

  const activeBrushMeta = BRUSH_TYPES.find((b) => b.id === brushType) || BRUSH_TYPES[0];
  const ActiveBrushIcon = activeBrushMeta.icon;
  const activeShapeMeta = SHAPE_TYPES.find((s) => s.id === shapeType) || SHAPE_TYPES[0];
  const ActiveShapeIcon = activeShapeMeta.icon;
  const isBrushTool = ['pen', 'pencil', 'sketch', 'highlighter'].includes(tool);

  const handleWheelZoom = (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    const nextZoom = Math.min(3, Math.max(0.25, Number((zoom * factor).toFixed(3))));
    if (nextZoom === zoom) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const worldX = (cx - pan.x) / zoom;
    const worldY = (cy - pan.y) / zoom;

    setZoom(nextZoom);
    setPan({
      x: cx - worldX * nextZoom,
      y: cy - worldY * nextZoom,
    });
  };

  return (
    <div
      className={`relative w-full h-[100dvh] overflow-hidden bg-[#FAFAFA] select-none touch-none ${
        isPanning ? '!cursor-grabbing' : ''
      }`}
      onWheel={handleWheelZoom}
      onAuxClick={(e) => {
        if (e.button === 1) e.preventDefault();
      }}
      onPointerDown={(e) => {
        if (e.button === 1) {
          e.preventDefault();
          setIsPanning(true);
          panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
          return;
        }
        if (tool === 'select') {
          setSelectedItemId(null);
          setEditingItemId(null);
          setConnectFromId(null);
          setBrushMenuOpen(false);
          setShapeMenuOpen(false);
          setColorPickerTarget(null);
        }
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const file = Array.from(e.dataTransfer.files || [])[0];
        if (file) addImageFromFile(file, toWorld(e.clientX, e.clientY));
      }}
    >
      {/* Miro Dotted Grid Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#D1D5DB 1.25px, transparent 1.25px)',
          backgroundSize: '24px 24px',
          backgroundPosition: `${pan.x}px ${pan.y}px`,
        }}
      />

      {/* Top Brand & Export Bar */}
      <div className="fixed top-[max(0.625rem,env(safe-area-inset-top))] left-2.5 right-2.5 sm:top-4 sm:left-4 sm:right-4 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 bg-white/95 backdrop-blur-md border border-gray-200/80 shadow-sm rounded-2xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 max-w-full">
          <img src="/assets/alias-logo.png" alt="ALIAS" className="h-4 sm:h-5 object-contain shrink-0" />
          <span className="h-4 w-px bg-gray-200 shrink-0" />
          <input
            type="text"
            value={boardTitle}
            onChange={(e) => setBoardTitle(e.target.value)}
            onPointerDown={(e) => e.stopPropagation()}
            placeholder="Board title..."
            className="text-xs font-semibold text-gray-800 bg-transparent focus:outline-none border-b border-transparent focus:border-[#FF184C] w-24 sm:w-44 min-w-0"
          />
          <a
            href="/crm-admin"
            title="Back to CRM Admin"
            className="inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-[11px] font-semibold text-gray-700 transition shrink-0"
          >
            <LayoutDashboard className="w-3 h-3" />
            <span className="hidden sm:inline">Admin</span>
          </a>
        </div>

        <div className="pointer-events-auto flex items-center gap-1 sm:gap-2 bg-white/95 backdrop-blur-md border border-gray-200/80 shadow-sm rounded-2xl px-1.5 py-1 sm:px-2 sm:py-1.5">
          {saveNotice && (
            <span className="text-[11px] font-semibold text-[#FF184C] px-1.5 sm:px-2">{saveNotice}</span>
          )}
          {isLocked && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-50 text-amber-700 text-[11px] font-semibold border border-amber-200">
              <Lock className="w-3 h-3" />
              <span className="hidden sm:inline">Non-Editable</span>
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (isLocked) setSaveAsNew(true);
              setSaveModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold bg-gray-900 hover:bg-gray-800 text-white transition cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isLocked ? 'Save Copy' : 'Save'}</span>
          </button>
          {!isLocked && (
            <>
              <span className="h-4 w-px bg-gray-200" />
              <button
                type="button"
                onClick={handleUndo}
                title="Undo (Ctrl+Z)"
                className="p-1.5 sm:p-2 rounded-xl text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                title="Redo (Ctrl+Y)"
                className="p-1.5 sm:p-2 rounded-xl text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <Redo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                title="Clear Board"
                className="p-1.5 sm:p-2 rounded-xl text-gray-600 hover:bg-red-50 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
          <span className="h-4 w-px bg-gray-200 mx-0.5" />
          <button
            type="button"
            onClick={handleDownloadImage}
            disabled={exporting}
            title="Download Image"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-bold bg-[#FF184C] hover:bg-[#E01442] text-white shadow-xs transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{exporting ? 'Exporting...' : 'Download Image'}</span>
          </button>
        </div>
      </div>

      {/* Left Floating Miro Toolbar (hidden when locked) */}
      {!isLocked && (
      <div className="fixed left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-30 bg-white/95 backdrop-blur-md border border-gray-200/80 shadow-lg rounded-2xl p-1.5 sm:p-2 flex flex-col gap-0.5 sm:gap-1">
        <button
          type="button"
          onClick={() => {
            setTool('select');
            setBrushMenuOpen(false);
            setShapeMenuOpen(false);
          }}
          title="Select / Move / Delete"
          className={`p-2.5 rounded-xl transition cursor-pointer ${
            tool === 'select'
              ? 'bg-[#FF184C] text-white shadow-xs'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`}
        >
          <MousePointer2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            setTool('hand');
            setBrushMenuOpen(false);
            setShapeMenuOpen(false);
          }}
          title="Pan Board"
          className={`p-2.5 rounded-xl transition cursor-pointer ${
            tool === 'hand'
              ? 'bg-[#FF184C] text-white shadow-xs'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`}
        >
          <Hand className="w-4 h-4" />
        </button>

        {/* Pen / Pencil / Sketch / Marker Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setTool(brushType);
              setBrushMenuOpen((o) => !o);
              setShapeMenuOpen(false);
            }}
            title={`Brush: ${activeBrushMeta.label}`}
            className={`w-full p-2.5 rounded-xl transition cursor-pointer flex items-center justify-center relative ${
              isBrushTool
                ? 'bg-[#FF184C] text-white shadow-xs'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            <ActiveBrushIcon className="w-4 h-4" />
            <ChevronDown className="w-2.5 h-2.5 absolute bottom-1 right-1 opacity-75" />
          </button>

          {brushMenuOpen && (
            <div className="absolute left-full top-0 ml-2.5 bg-white border border-gray-200 shadow-xl rounded-2xl p-2 w-40 space-y-1 z-40">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Drawing Tools
              </div>
              {BRUSH_TYPES.map((b) => {
                const Icon = b.icon;
                const active = tool === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setBrushType(b.id);
                      setTool(b.id);
                      setBrushMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium cursor-pointer transition ${
                      active ? 'bg-rose-50 text-[#FF184C] font-semibold' : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {b.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setTool('eraser');
            setBrushMenuOpen(false);
            setShapeMenuOpen(false);
          }}
          title="Eraser"
          className={`p-2.5 rounded-xl transition cursor-pointer ${
            tool === 'eraser'
              ? 'bg-[#FF184C] text-white shadow-xs'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`}
        >
          <Eraser className="w-4 h-4" />
        </button>

        {/* Shapes Picker */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setTool('shape');
              setShapeMenuOpen((o) => !o);
              setBrushMenuOpen(false);
            }}
            title={`Shape: ${activeShapeMeta.label}`}
            className={`w-full p-2.5 rounded-xl transition cursor-pointer flex items-center justify-center relative ${
              tool === 'shape'
                ? 'bg-[#FF184C] text-white shadow-xs'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            <ActiveShapeIcon className="w-4 h-4" />
            <ChevronDown className="w-2.5 h-2.5 absolute bottom-1 right-1 opacity-75" />
          </button>

          {shapeMenuOpen && (
            <div className="absolute left-full top-0 ml-2.5 bg-white border border-gray-200 shadow-xl rounded-2xl p-2 w-44 z-40">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Interactable Shapes
              </div>
              <div className="grid grid-cols-2 gap-1 mt-1">
                {SHAPE_TYPES.map((s) => {
                  const Icon = s.icon;
                  const active = tool === 'shape' && shapeType === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setShapeType(s.id);
                        setTool('shape');
                        setShapeMenuOpen(false);
                      }}
                      className={`flex items-center gap-1.5 px-2 py-2 rounded-xl text-[11px] font-medium cursor-pointer transition ${
                        active
                          ? 'bg-rose-50 text-[#FF184C] font-semibold'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{s.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setTool('text');
            setBrushMenuOpen(false);
            setShapeMenuOpen(false);
          }}
          title="Text"
          className={`p-2.5 rounded-xl transition cursor-pointer ${
            tool === 'text'
              ? 'bg-[#FF184C] text-white shadow-xs'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`}
        >
          <Type className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            setTool('sticky');
            setBrushMenuOpen(false);
            setShapeMenuOpen(false);
          }}
          title="Sticky Note"
          className={`p-2.5 rounded-xl transition cursor-pointer ${
            tool === 'sticky'
              ? 'bg-[#FF184C] text-white shadow-xs'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`}
        >
          <StickyNote className="w-4 h-4" />
        </button>

        <div className="h-px bg-gray-200 my-1" />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Add Image"
          className="p-2.5 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-gray-900 cursor-pointer"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) addImageFromFile(file);
            e.target.value = '';
          }}
        />
      </div>
      )}

      {/* Bottom Color, Font Size & Stroke Bar (hidden when locked) */}
      {!isLocked && (
      <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-2.5 right-2.5 md:left-1/2 md:right-auto md:-translate-x-1/2 md:bottom-4 z-30 bg-white/95 backdrop-blur-md border border-gray-200/80 shadow-lg rounded-full px-3 py-1.5 sm:px-4 sm:py-2 flex items-center justify-between md:justify-start gap-2.5 sm:gap-3.5 overflow-x-auto">
        <div className="flex items-center gap-2.5 shrink-0">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setColor(c);
                if (selectedItemId) {
                  setItems((prev) =>
                    prev.map((it) => (it.id === selectedItemId ? { ...it, color: c } : it))
                  );
                }
              }}
              style={{ backgroundColor: c }}
              className={`w-5 h-5 rounded-full transition cursor-pointer ${
                color === c ? 'ring-2 ring-offset-2 ring-gray-900 scale-110' : 'hover:scale-110'
              }`}
            />
          ))}

          {/* Custom Modern Color Picker Trigger */}
          <div className="relative shrink-0 flex items-center justify-center">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setColorPickerTarget((t) => (t === 'global' ? null : 'global'));
              }}
              title="Choose custom color"
              className="w-5 h-5 rounded-full border border-gray-300 cursor-pointer transition hover:scale-110 block"
              style={{
                background: 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)',
              }}
            />
            {colorPickerTarget === 'global' && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50"
              >
                <ModernColorPopover
                  value={color}
                  onChange={(next) => {
                    setColor(next);
                    if (selectedItemId) {
                      setItems((prev) =>
                        prev.map((it) => (it.id === selectedItemId ? { ...it, color: next } : it))
                      );
                    }
                  }}
                  onClose={() => setColorPickerTarget(null)}
                />
              </div>
            )}
          </div>
        </div>

        <span className="h-4 w-px bg-gray-200 shrink-0" />

        {/* Stroke Widths */}
        <div className="flex items-center gap-1 shrink-0">
          {STROKE_WIDTHS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setStrokeWidth(w)}
              className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition ${
                strokeWidth === w ? 'bg-gray-900 text-white' : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <span
                className="rounded-full bg-current"
                style={{ width: Math.min(14, w + 2), height: Math.min(14, w + 2) }}
              />
            </button>
          ))}
        </div>

        <span className="h-4 w-px bg-gray-200 shrink-0" />

        {/* Font Size Selector */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-semibold text-gray-500">Size</span>
          <select
            value={
              items.find((it) => it.id === selectedItemId && it.kind === 'text')?.fontSize ||
              fontSize
            }
            onChange={(e) => {
              const nextSize = Number(e.target.value);
              setFontSize(nextSize);
              if (selectedItemId) {
                setItems((prev) =>
                  prev.map((it) =>
                    it.id === selectedItemId && it.kind === 'text'
                      ? { ...it, fontSize: nextSize }
                      : it
                  )
                );
              }
            }}
            className="text-xs font-semibold text-gray-800 bg-gray-100 rounded-full px-2.5 py-1 focus:outline-none cursor-pointer"
          >
            {FONT_SIZES.map((sz) => (
              <option key={sz} value={sz}>
                {sz}px
              </option>
            ))}
          </select>
        </div>

        <span className="h-4 w-px bg-gray-200 shrink-0" />

        {/* Line Style Selector (Solid / Dashed / Dotted) */}
        <div className="flex items-center gap-1 shrink-0" title="Line style">
          {[
            { id: 'solid', label: 'Solid', border: 'border-solid' },
            { id: 'dashed', label: 'Dashed', border: 'border-dashed' },
            { id: 'dotted', label: 'Dotted', border: 'border-dotted' },
          ].map((ls) => {
            const selectedShape = items.find((it) => it.id === selectedItemId && it.kind === 'shape');
            const activeStyle = selectedShape ? selectedShape.lineStyle || 'solid' : lineStyle;
            const isActive = activeStyle === ls.id;
            return (
              <button
                key={ls.id}
                type="button"
                title={ls.label}
                onClick={() => {
                  setLineStyle(ls.id);
                  if (selectedItemId) {
                    setItems((prev) =>
                      prev.map((it) =>
                        it.id === selectedItemId && it.kind === 'shape'
                          ? { ...it, lineStyle: ls.id }
                          : it
                      )
                    );
                  }
                }}
                className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition ${
                  isActive ? 'bg-gray-900 text-white' : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <span className={`w-4 border-t-2 border-current ${ls.border}`} />
              </button>
            );
          })}
        </div>
      </div>
      )}

      {connectFromId && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-40 bg-gray-900 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-2.5"
        >
          <span>Tap another shape to join</span>
          <button
            type="button"
            onClick={() => setConnectFromId(null)}
            className="px-2 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-[11px] cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Bottom-Right Zoom & Center Controls */}
      <div className="fixed bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+3.5rem)] right-2.5 md:bottom-4 md:right-4 z-30 bg-white/95 backdrop-blur-md border border-gray-200/80 shadow-sm rounded-full px-1.5 py-1 sm:px-2 flex items-center gap-0.5 sm:gap-1 text-xs font-medium text-gray-700">
        <button
          type="button"
          onClick={handleCenterWorkspace}
          title="Back to Center"
          className="inline-flex items-center gap-1 px-2 py-1.5 sm:px-2.5 rounded-full hover:bg-rose-50 hover:text-[#FF184C] text-gray-700 cursor-pointer transition"
        >
          <LocateFixed className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Center</span>
        </button>
        <span className="h-3.5 w-px bg-gray-200" />
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.35, Number((z - 0.15).toFixed(2))))}
          className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          className="px-2 py-1 rounded-full hover:bg-gray-100 cursor-pointer"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))}
          className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Interactable Shapes, Images, Sticky Notes, and Text Layer */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
        }}
      >
        {[...items, ...(draftShape ? [draftShape] : [])].map((it) => {
          const isSelected = selectedItemId === it.id;
          const isEditing = editingItemId === it.id;

          return (
            <div
              key={it.id}
              onPointerDown={(e) => startItemDrag(e, it, 'move')}
              onDoubleClick={(e) => {
                e.stopPropagation();
                if (it.kind === 'sticky' || it.kind === 'text') setEditingItemId(it.id);
              }}
              style={{
                left: it.x,
                top: it.y,
                width: it.w,
                height: it.h,
                backgroundColor: it.kind === 'sticky' ? it.color : undefined,
              }}
              className={`absolute group touch-none ${
                tool === 'select' ? 'pointer-events-auto cursor-move' : 'pointer-events-none'
              } ${it.kind === 'sticky' ? 'p-3.5 shadow-md rounded-lg' : ''} ${
                isSelected ? 'ring-2 ring-[#FF184C] ring-offset-2' : ''
              }`}
            >
              {/* Floating Action Bar when selected */}
              {isSelected && (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="absolute -top-11 left-0 flex items-center gap-1.5 bg-white border border-gray-200 shadow-md rounded-full px-2.5 py-1 z-30 whitespace-nowrap"
                >
                  {it.kind === 'shape' && (
                    <>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setColorPickerTarget((t) =>
                              t === 'shape-stroke' ? null : 'shape-stroke'
                            )
                          }
                          title="Shape Border Color"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-600 cursor-pointer"
                        >
                          <span>Stroke</span>
                          <span
                            className="w-4 h-4 rounded-full border border-gray-300 inline-block"
                            style={{ backgroundColor: it.color || '#111827' }}
                          />
                        </button>
                        {colorPickerTarget === 'shape-stroke' && (
                          <div className="absolute top-8 left-0 z-50">
                            <ModernColorPopover
                              value={it.color || '#111827'}
                              onChange={(val) =>
                                setItems((prev) =>
                                  prev.map((x) => (x.id === it.id ? { ...x, color: val } : x))
                                )
                              }
                              onClose={() => setColorPickerTarget(null)}
                            />
                          </div>
                        )}
                      </div>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setColorPickerTarget((t) =>
                              t === 'shape-fill' ? null : 'shape-fill'
                            )
                          }
                          title="Shape Fill Color"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-600 cursor-pointer"
                        >
                          <span>Fill</span>
                          <span
                            className="w-4 h-4 rounded-full border border-gray-300 inline-block"
                            style={{
                              backgroundColor:
                                it.fill && it.fill !== 'transparent' ? it.fill : '#ffffff',
                              backgroundImage:
                                !it.fill || it.fill === 'transparent'
                                  ? 'linear-gradient(45deg, #ef4444 45%, transparent 45%, transparent 55%, #ef4444 55%)'
                                  : undefined,
                            }}
                          />
                        </button>
                        {colorPickerTarget === 'shape-fill' && (
                          <div className="absolute top-8 left-0 z-50">
                            <ModernColorPopover
                              value={
                                it.fill && it.fill !== 'transparent' ? it.fill : '#FF184C'
                              }
                              allowTransparent
                              isTransparent={!it.fill || it.fill === 'transparent'}
                              onChange={(val) =>
                                setItems((prev) =>
                                  prev.map((x) => (x.id === it.id ? { ...x, fill: val } : x))
                                )
                              }
                              onClose={() => setColorPickerTarget(null)}
                            />
                          </div>
                        )}
                      </div>

                      <span className="h-3.5 w-px bg-gray-200" />

                      {/* Line Style (Solid / Dashed / Dotted) */}
                      <div className="flex items-center gap-0.5">
                        {[
                          { id: 'solid', label: 'Solid', border: 'border-solid' },
                          { id: 'dashed', label: 'Dashed', border: 'border-dashed' },
                          { id: 'dotted', label: 'Dotted', border: 'border-dotted' },
                        ].map((ls) => (
                          <button
                            key={ls.id}
                            type="button"
                            title={`${ls.label} line`}
                            onClick={() =>
                              setItems((prev) =>
                                prev.map((x) => (x.id === it.id ? { ...x, lineStyle: ls.id } : x))
                              )
                            }
                            className={`w-6 h-6 rounded-full flex items-center justify-center cursor-pointer transition ${
                              (it.lineStyle || 'solid') === ls.id
                                ? 'bg-gray-900 text-white'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                          >
                            <span className={`w-3.5 border-t-2 border-current ${ls.border}`} />
                          </button>
                        ))}
                      </div>

                      {(it.shapeType === 'line' || it.shapeType === 'arrow') && (
                        <button
                          type="button"
                          onClick={() =>
                            setItems((prev) =>
                              prev.map((x) =>
                                x.id === it.id
                                  ? { ...x, shapeType: x.shapeType === 'arrow' ? 'line' : 'arrow' }
                                  : x
                              )
                            )
                          }
                          title="Switch Line / Arrow"
                          className="px-2 py-0.5 rounded-full text-[11px] font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
                        >
                          {it.shapeType === 'arrow' ? 'Arrow →' : 'Line —'}
                        </button>
                      )}

                      <span className="h-3.5 w-px bg-gray-200" />
                    </>
                  )}
                  {it.shapeType !== 'line' && it.shapeType !== 'arrow' && (
                    <button
                      type="button"
                      onClick={() => {
                        setConnectFromId(it.id);
                        setSelectedItemId(null);
                      }}
                      title="Join to another shape with a line/arrow"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold text-[#FF184C] hover:bg-rose-50 cursor-pointer"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Connect</span>
                    </button>
                  )}
                  {it.kind === 'text' && (
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) =>
                          prev.map((x) =>
                            x.id === it.id
                              ? {
                                  ...x,
                                  fontFamily:
                                    x.fontFamily === 'instrument' ? 'helvetica' : 'instrument',
                                }
                              : x
                          )
                        )
                      }
                      title="Toggle Helvetica Neue / Instrument Serif"
                      className="px-2 py-0.5 rounded-full text-[11px] font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
                    >
                      {it.fontFamily === 'instrument' ? 'Instrument Serif' : 'Helvetica Neue'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={duplicateSelectedItem}
                    title="Duplicate (Ctrl+D)"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={deleteSelectedItem}
                    title="Delete (Del)"
                    className="p-1 rounded-full text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {it.kind === 'shape' && <ShapeSvg item={it} />}

              {it.kind === 'image' && (
                <img
                  src={it.src}
                  alt="Board item"
                  draggable={false}
                  className="w-full h-full object-contain rounded-lg shadow-sm"
                />
              )}

              {(it.kind === 'sticky' || it.kind === 'text') &&
                (isEditing ? (
                  <textarea
                    autoFocus
                    value={it.text}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x) => (x.id === it.id ? { ...x, text: e.target.value } : x))
                      )
                    }
                    onBlur={() => setEditingItemId(null)}
                    onPointerDown={(e) => e.stopPropagation()}
                    style={{
                      color: it.kind === 'text' ? it.color : '#111827',
                      fontSize: it.kind === 'text' ? it.fontSize : 15,
                      fontFamily:
                        it.kind === 'text' && it.fontFamily === 'instrument'
                          ? "'Instrument Serif', serif"
                          : "'Helvetica Neue', sans-serif",
                      fontStyle:
                        it.kind === 'text' && it.fontFamily === 'instrument' ? 'italic' : 'normal',
                      fontWeight: it.kind === 'text' && it.fontFamily === 'instrument' ? 400 : 500,
                      letterSpacing: it.kind === 'text' ? '-0.025em' : 'normal',
                    }}
                    className={`w-full h-full bg-transparent resize-none focus:outline-none leading-tight ${
                      it.kind === 'text' && it.fontFamily === 'instrument'
                        ? 'font-instrument-serif'
                        : ''
                    }`}
                  />
                ) : (
                  <div
                    style={{
                      color: it.kind === 'text' ? it.color : '#111827',
                      fontSize: it.kind === 'text' ? it.fontSize : 15,
                      fontFamily:
                        it.kind === 'text' && it.fontFamily === 'instrument'
                          ? "'Instrument Serif', serif"
                          : "'Helvetica Neue', sans-serif",
                      fontStyle:
                        it.kind === 'text' && it.fontFamily === 'instrument' ? 'italic' : 'normal',
                      fontWeight: it.kind === 'text' && it.fontFamily === 'instrument' ? 400 : 500,
                      letterSpacing: it.kind === 'text' ? '-0.025em' : 'normal',
                    }}
                    className={`whitespace-pre-wrap break-words leading-tight ${
                      it.kind === 'text' && it.fontFamily === 'instrument'
                        ? 'font-instrument-serif'
                        : ''
                    }`}
                  >
                    {it.kind === 'text' ? renderHighlightedText(it.text) : it.text}
                  </div>
                ))}

              {isSelected && it.kind === 'text' && (
                <div
                  onPointerDown={(e) => startItemDrag(e, it, 'resize-x')}
                  title="Extend / shrink text width"
                  className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-2.5 h-5 rounded-full bg-white border-2 border-[#FF184C] cursor-ew-resize shadow-xs"
                />
              )}

              {isSelected && (it.kind === 'image' || it.kind === 'sticky' || it.kind === 'shape' || it.kind === 'text') && (
                <div
                  onPointerDown={(e) => startItemDrag(e, it, 'resize')}
                  title={it.kind === 'text' ? 'Scale text size' : 'Resize'}
                  className="absolute -right-1.5 -bottom-1.5 w-3.5 h-3.5 rounded-full bg-[#FF184C] border-2 border-white cursor-nwse-resize"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Main Freehand Drawing Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        className={`absolute inset-0 w-full h-full touch-none ${
          isPanning
            ? '!cursor-grabbing z-20'
            : tool === 'hand'
            ? 'cursor-grab active:cursor-grabbing z-20'
            : tool === 'select'
            ? 'pointer-events-none z-0'
            : 'cursor-crosshair z-20'
        }`}
      />

      {/* Save Board Modal */}
      {saveModalOpen && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveToAdmin}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Save to Admin Dashboard</h2>
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="text-xs font-medium text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">File Name</label>
              <input
                type="text"
                required
                autoFocus
                value={boardTitle}
                onChange={(e) => setBoardTitle(e.target.value)}
                placeholder="e.g., Q4 Austin Reel Plan"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700">What to Save</label>
              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-200 cursor-pointer hover:border-[#FF184C]">
                <input
                  type="radio"
                  name="saveScope"
                  checked={saveScope === 'selected_or_view'}
                  onChange={() => setSaveScope('selected_or_view')}
                  className="mt-0.5 text-[#FF184C]"
                />
                <div>
                  <div className="text-xs font-semibold text-gray-900">
                    {selectedItemId ? 'Only Selected Item' : 'Only Current Screen View'}
                  </div>
                  <div className="text-[11px] text-gray-500">
                    {selectedItemId
                      ? 'Saves only the selected shape, image, sticky, or text.'
                      : 'Saves only the elements & drawings visible in your current frame.'}
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-200 cursor-pointer hover:border-[#FF184C]">
                <input
                  type="radio"
                  name="saveScope"
                  checked={saveScope === 'all'}
                  onChange={() => setSaveScope('all')}
                  className="mt-0.5 text-[#FF184C]"
                />
                <div>
                  <div className="text-xs font-semibold text-gray-900">Entire Board</div>
                  <div className="text-[11px] text-gray-500">
                    Saves everything across the whole board.
                  </div>
                </div>
              </label>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700">Permissions</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSaveEditable(true)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                    saveEditable
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Unlock className="w-3.5 h-3.5" />
                  Editable
                </button>
                <button
                  type="button"
                  onClick={() => setSaveEditable(false)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                    !saveEditable
                      ? 'bg-amber-50 border-amber-300 text-amber-700'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  Non-Editable
                </button>
              </div>
              <p className="text-[11px] text-gray-400">
                {saveEditable
                  ? 'You can reopen, edit, move, or delete items later.'
                  : 'Locked — existing content cannot be deleted or edited.'}
              </p>
            </div>

            {boardId && !isLocked && (
              <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveAsNew}
                  onChange={(e) => setSaveAsNew(e.target.checked)}
                  className="rounded border-gray-300 text-[#FF184C]"
                />
                Save as a new file copy (keep previous file untouched)
              </label>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="px-4 py-2 rounded-full text-xs font-medium text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingBoard}
                className="px-5 py-2 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white cursor-pointer"
              >
                {savingBoard ? 'Saving...' : 'Save File'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function hexToHsv(hex) {
  let clean = (hex || '#111827').replace('#', '');
  if (clean.length === 3) clean = clean.split('').map((c) => c + c).join('');
  const r = parseInt(clean.slice(0, 2), 16) / 255 || 0;
  const g = parseInt(clean.slice(2, 4), 16) / 255 || 0;
  const b = parseInt(clean.slice(4, 6), 16) / 255 || 0;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function hsvToHex(h, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function ModernColorPopover({ value, onChange, onClose, allowTransparent, isTransparent }) {
  const [hsv, setHsv] = useState(() => hexToHsv(value));
  const [hexInput, setHexInput] = useState((value || '#111827').toUpperCase());
  const svRef = useRef(null);

  useEffect(() => {
    setHsv(hexToHsv(value));
    setHexInput((value || '#111827').toUpperCase());
  }, [value]);

  const pickSV = (e) => {
    const rect = svRef.current.getBoundingClientRect();
    const s = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const v = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
    const nextHsv = { ...hsv, s, v };
    setHsv(nextHsv);
    const hex = hsvToHex(nextHsv.h, nextHsv.s, nextHsv.v);
    setHexInput(hex);
    onChange(hex);
  };

  return (
    <div className="w-60 bg-white/95 backdrop-blur-xl border border-gray-200/90 shadow-[0_20px_50px_rgba(0,0,0,0.16)] rounded-2xl p-3.5 space-y-3">
      {/* 2D Saturation / Brightness Box */}
      <div
        ref={svRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          pickSV(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) pickSV(e);
        }}
        className="relative w-full h-32 rounded-xl overflow-hidden cursor-crosshair"
        style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
      >
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to right, #fff, transparent)' }}
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, #000, transparent)' }}
        />
        <div
          className="absolute w-3.5 h-3.5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white shadow-md pointer-events-none"
          style={{
            left: `${hsv.s * 100}%`,
            bottom: `${hsv.v * 100}%`,
            backgroundColor: hexInput,
          }}
        />
      </div>

      {/* Rainbow Hue Slider */}
      <input
        type="range"
        min={0}
        max={359}
        value={hsv.h}
        onChange={(e) => {
          const nextH = Number(e.target.value);
          const nextHsv = { ...hsv, h: nextH };
          setHsv(nextHsv);
          const hex = hsvToHex(nextHsv.h, nextHsv.s, nextHsv.v);
          setHexInput(hex);
          onChange(hex);
        }}
        className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
        style={{
          background:
            'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
        }}
      />

      {/* Curated Swatches */}
      <div className="grid grid-cols-6 gap-1.5">
        {PICKER_SWATCHES.map((sw) => (
          <button
            key={sw}
            type="button"
            onClick={() => {
              setHexInput(sw);
              onChange(sw);
            }}
            style={{ backgroundColor: sw }}
            className="w-6 h-6 rounded-full border border-gray-200 hover:scale-110 transition cursor-pointer mx-auto"
          />
        ))}
      </div>

      {/* Hex Input + Optional Transparent + Done */}
      <div className="flex items-center gap-1.5 pt-1">
        <input
          type="text"
          value={hexInput}
          onChange={(e) => {
            const val = e.target.value.toUpperCase();
            setHexInput(val);
            if (/^#[0-9A-F]{6}$/.test(val)) onChange(val);
          }}
          className="w-24 px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-mono text-gray-800 focus:outline-none focus:border-[#FF184C]"
        />
        {allowTransparent && (
          <button
            type="button"
            onClick={() => onChange('transparent')}
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
              isTransparent
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            None
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="ml-auto px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#FF184C] text-white hover:bg-[#E01442] cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}

function renderHighlightedText(text) {
  const parts = String(text || '').split(/(\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <span
          key={idx}
          className="font-instrument-serif"
          style={{ letterSpacing: '-0.01em' }}
        >
          {part.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function drawRichBoardText(ctx, item) {
  const size = item.fontSize || 24;
  const lineHeight = Math.round(size * 1.22);
  const maxWidth = Math.max(40, (item.w || 220) - 4);
  const startX = item.x + 2;
  let curY = item.y + size;
  ctx.fillStyle = item.color || '#111827';
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = '-0.025em';
  }

  const rawLines = String(item.text || '').split('\n');
  for (const rawLine of rawLines) {
    // Tokenize into words/spaces while preserving *highlight* segments
    const parts = rawLine.split(/(\*[^*]+\*)/g);
    const tokens = [];
    for (const part of parts) {
      if (!part) continue;
      const isHighlight = part.startsWith('*') && part.endsWith('*') && part.length > 2;
      const clean = isHighlight ? part.slice(1, -1) : part;
      const useInstrument = isHighlight || item.fontFamily === 'instrument';
      const chunks = clean.split(/(\s+)/);
      for (const ch of chunks) {
        if (ch) tokens.push({ text: ch, useInstrument });
      }
    }

    let curX = startX;
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      ctx.font = tok.useInstrument
        ? `italic 400 ${size}px 'Instrument Serif', serif`
        : `500 ${size}px 'Helvetica Neue', sans-serif`;
      const w = ctx.measureText(tok.text).width;
      const isSpace = /^\s+$/.test(tok.text);

      if (!isSpace && curX > startX && curX - startX + w > maxWidth) {
        curY += lineHeight;
        curX = startX;
      }
      if (isSpace && curX === startX) continue;

      ctx.fillText(tok.text, curX, curY);
      curX += w;
    }
    curY += lineHeight;
  }

  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = '0px';
  }
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const lines = String(text).split('\n');
  let curY = y;
  for (const rawLine of lines) {
    const words = rawLine.split(' ');
    let line = '';
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && n > 0) {
        ctx.fillText(line, x, curY);
        line = words[n] + ' ';
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
}
