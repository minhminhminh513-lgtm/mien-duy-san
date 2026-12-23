import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, Maximize2, Minus, Plus } from 'lucide-react';
import {
  BOARD_EDGES,
  BOARD_NODES,
  CHARACTERS,
  CRAFT_META,
  CRAFT_PRODUCT_IMAGES,
  CRAFT_WORKSHOP_IMAGES,
  LOTUS_COIN_IMAGE,
  MAP_REGIONS,
  NODE_MAP,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../../data/heritageData';
import { renderAllCharacter3DSnapshots } from '../../lib/character3dSnapshots';
import type { BoardNode, MapRegionId, PlayerState } from '../../types/heritage';

interface BoardViewProps {
  players: PlayerState[];
  activePlayerId: string;
  validNextNodeIds: string[];
  stepsLeft: number;
  freeWalkMode: boolean;
  selectedMapId: MapRegionId;
  onChangeMap?: (mapId: MapRegionId) => void;
  onSelectNextNode: (nodeId: string) => void;
  onInspectVillage: (craftId: string) => void;
}

/** Delicate blooming pink-and-gold Vietnamese lotus blossom emblem */
function LotusBlossom({ scale = 1 }: { scale?: number }) {
  return (
    <g transform={`scale(${scale})`} className="pointer-events-none">
      {/* Soft emerald lily pad */}
      <ellipse cx="0" cy="7" rx="22" ry="9" fill="#14532D" opacity="0.72" />
      <path d="M0 7 L17 3" stroke="#052E16" strokeWidth="1.2" opacity="0.7" />
      {/* Outer pink petals */}
      {[-56, -28, 0, 28, 56].map((deg) => (
        <path
          key={deg}
          d="M0 6 C-7 -4 -6 -16 0 -22 C6 -16 7 -4 0 6 Z"
          fill={Math.abs(deg) === 56 ? '#DB2777' : Math.abs(deg) === 28 ? '#F472B6' : '#FBCFE8'}
          stroke="#FFF1F2"
          strokeWidth="0.9"
          transform={`rotate(${deg} 0 6)`}
        />
      ))}
      {/* Golden stamen core */}
      <ellipse cx="0" cy="0" rx="5.5" ry="4" fill="#FACC15" stroke="#B45309" strokeWidth="0.9" />
      <circle cx="0" cy="-1" r="2" fill="#FEF08A" />
    </g>
  );
}

/** Pick a realistic craft workshop or product photograph for each village node */
function getVillagePhoto(node: BoardNode, idx: number): string {
  const cat = node.category ?? 'gom';
  return idx % 2 === 0 ? CRAFT_WORKSHOP_IMAGES[cat] : CRAFT_PRODUCT_IMAGES[cat];
}

/** Delicate quadratic Bezier curve between two nodes */
function getCurvedEdge(a: BoardNode, b: BoardNode) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const hash = (a.id.charCodeAt(0) + b.id.charCodeAt(0) + a.id.charCodeAt(a.id.length - 1)) % 5;
  const isCenterBridge = a.id === 'V18' || b.id === 'V18';
  const offset = isCenterBridge ? 0 : (hash - 2) * 12;
  const cx = mx + nx * offset;
  const cy = my + ny * offset;
  return {
    d: `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`,
    mx: 0.25 * a.x + 0.5 * cx + 0.25 * b.x,
    my: 0.25 * a.y + 0.5 * cy + 0.25 * b.y,
  };
}

function getCurvedArrow(from: BoardNode, to: BoardNode) {
  const curve = getCurvedEdge(from, to);
  const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
  return { mx: curve.mx, my: curve.my, angle };
}

/** Ambient blooming lotus clusters nestled on the central pond around Xuân La */
const POND_LOTUSES: { x: number; y: number; scale: number }[] = [
  { x: 870, y: 545, scale: 0.85 },
  { x: 1135, y: 550, scale: 0.92 },
  { x: 880, y: 718, scale: 0.9 },
  { x: 1125, y: 712, scale: 0.82 },
  { x: 1000, y: 495, scale: 0.78 },
  { x: 1000, y: 765, scale: 0.78 },
  { x: 825, y: 632, scale: 0.72 },
  { x: 1175, y: 632, scale: 0.72 },
];

export default function BoardView({
  players,
  activePlayerId,
  validNextNodeIds,
  stepsLeft,
  freeWalkMode,
  selectedMapId,
  onChangeMap,
  onSelectNextNode,
  onInspectVillage,
}: BoardViewProps) {
  const activeMap = useMemo(
    () => MAP_REGIONS.find((m) => m.id === selectedMapId) ?? MAP_REGIONS[0],
    [selectedMapId],
  );
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ active: boolean; x: number; y: number; panX: number; panY: number }>({
    active: false,
    x: 0,
    y: 0,
    panX: 0,
    panY: 0,
  });

  const [viewport, setViewport] = useState({ w: 1280, h: 720 });
  const [zoom, setZoom] = useState(1.0);
  const [followMode, setFollowMode] = useState(false);
  const [isOverview, setIsOverview] = useState(true);
  const [pan, setPan] = useState({ x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 });
  const [dragging, setDragging] = useState(false);

  const activePlayer = players.find((p) => p.id === activePlayerId) ?? players[0];
  const activeNode = NODE_MAP[activePlayer.nodeId];
  const validSet = new Set(validNextNodeIds);

  const tokenSnapshots = useMemo(
    () => renderAllCharacter3DSnapshots(CHARACTERS.map((c) => c.id)),
    [],
  );

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setViewport({
          w: containerRef.current.clientWidth || window.innerWidth,
          h: containerRef.current.clientHeight || window.innerHeight,
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const overviewZoom = Math.min(viewport.w / WORLD_WIDTH, viewport.h / WORLD_HEIGHT) * 0.94;

  const clampPan = useCallback(
    (cx: number, cy: number) => ({
      x: Math.max(140, Math.min(WORLD_WIDTH - 140, cx)),
      y: Math.max(110, Math.min(WORLD_HEIGHT - 110, cy)),
    }),
    [],
  );

  useEffect(() => {
    if (!followMode || !activeNode || isOverview) return;
    setPan(clampPan(activeNode.x, activeNode.y));
  }, [activeNode, clampPan, followMode, isOverview]);

  const handleZoomIn = () => {
    setIsOverview(false);
    setZoom((z) => {
      const base = isOverview ? overviewZoom : z;
      return Math.min(1.65, Number((base + 0.18).toFixed(2)));
    });
  };

  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(overviewZoom, Number((z - 0.18).toFixed(2)));
      if (next <= overviewZoom + 0.03) {
        setIsOverview(true);
        setFollowMode(false);
        setPan({ x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 });
      }
      return next;
    });
  };

  const handleCenterOnCharacter = () => {
    setIsOverview(false);
    setFollowMode(true);
    setZoom(Math.max(1.05, overviewZoom * 1.65));
    if (activeNode) setPan(clampPan(activeNode.x, activeNode.y));
  };

  const handleToggleOverview = () => {
    if (isOverview) {
      handleCenterOnCharacter();
    } else {
      setIsOverview(true);
      setFollowMode(false);
      setZoom(overviewZoom);
      setPan({ x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-board-node="true"]')) return;
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setDragging(true);
    setFollowMode(false);
    setIsOverview(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const activeScale = isOverview ? overviewZoom : zoom;
    const dx = (e.clientX - dragRef.current.x) / activeScale;
    const dy = (e.clientY - dragRef.current.y) / activeScale;
    setPan(clampPan(dragRef.current.panX - dx, dragRef.current.panY - dy));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((z) => {
      const base = isOverview ? overviewZoom : z;
      const next = Math.max(overviewZoom, Math.min(1.65, Number((base + delta).toFixed(2))));
      if (next <= overviewZoom + 0.03) {
        setIsOverview(true);
        setFollowMode(false);
        setPan({ x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 });
      } else {
        setIsOverview(false);
      }
      return next;
    });
  };

  const tokensByNode: Record<string, PlayerState[]> = {};
  for (const p of players) {
    if (!tokensByNode[p.nodeId]) tokensByNode[p.nodeId] = [];
    tokensByNode[p.nodeId].push(p);
  }

  const effectiveZoom = isOverview ? overviewZoom : zoom;
  const translateX = viewport.w / 2 - pan.x * effectiveZoom;
  const translateY = viewport.h / 2 - pan.y * effectiveZoom;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
      className={`relative h-full w-full overflow-hidden bg-[#1D3224] select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <div
        style={{
          width: WORLD_WIDTH,
          height: WORLD_HEIGHT,
          transform: `translate(${translateX}px, ${translateY}px) scale(${effectiveZoom})`,
          transformOrigin: '0 0',
          transition: dragging ? 'none' : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <svg
          width={WORLD_WIDTH}
          height={WORLD_HEIGHT}
          viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
          className="block h-full w-full overflow-visible"
          role="img"
          aria-label={`Bản đồ ${activeMap.name} — 19 làng nghề truyền thống Việt Nam`}
        >
          <defs>
            {CHARACTERS.map((char) => (
              <clipPath key={char.id} id={`clip-token-${char.id}`}>
                <circle cx="0" cy="0" r="24" />
              </clipPath>
            ))}
            <clipPath id="clip-village-photo">
              <circle cx="0" cy="-2" r="42" />
            </clipPath>
            <clipPath id="clip-lotus-coin">
              <circle cx="0" cy="-2" r="34" />
            </clipPath>
            <radialGradient id="startEmeraldAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(52, 211, 153, 0.52)" />
              <stop offset="60%" stopColor="rgba(16, 185, 129, 0.16)" />
              <stop offset="100%" stopColor="rgba(16, 185, 129, 0)" />
            </radialGradient>
            <radialGradient id="goalCrimsonAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(254, 240, 138, 0.58)" />
              <stop offset="52%" stopColor="rgba(225, 29, 72, 0.24)" />
              <stop offset="100%" stopColor="rgba(225, 29, 72, 0)" />
            </radialGradient>
            <filter id="nodeShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#09110D" floodOpacity="0.48" />
            </filter>
            <filter id="labelShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#070E0B" floodOpacity="0.65" />
            </filter>
            <filter id="glowGold" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Regional Vietnam landscape background softly toned for refined readability */}
          <image
            href={activeMap.image}
            x="0"
            y="0"
            width={WORLD_WIDTH}
            height={WORLD_HEIGHT}
            preserveAspectRatio="xMidYMid slice"
          />
          <rect
            x="0"
            y="0"
            width={WORLD_WIDTH}
            height={WORLD_HEIGHT}
            fill="rgba(10, 24, 18, 0.16)"
          />

          {/* ================= DELICATE, REFINED THIN GOLDEN SILK PATHS ================= */}
          {BOARD_EDGES.map(([a, b]) => {
            const { d } = getCurvedEdge(a, b);
            const isActiveEdge =
              (a.id === activePlayer.nodeId && validSet.has(b.id)) ||
              (b.id === activePlayer.nodeId && validSet.has(a.id));

            return (
              <g key={`path-${a.id}-${b.id}`}>
                {/* Subtle soft drop line so path sits crisply on grass without wide road bulk */}
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(8, 18, 14, 0.48)"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                />
                {/* Fine brushed-gold silk thread line */}
                <path
                  d={d}
                  fill="none"
                  stroke="#EED6A1"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeOpacity="0.92"
                />
                {/* Whisper-fine dashed inner stitch */}
                <path
                  d={d}
                  fill="none"
                  stroke="#784C17"
                  strokeWidth="1.2"
                  strokeDasharray="4 10"
                  strokeLinecap="round"
                  strokeOpacity="0.55"
                />

                {/* Illuminated path option when choosing next move */}
                {isActiveEdge && (
                  <>
                    <path
                      d={d}
                      fill="none"
                      stroke={freeWalkMode ? '#34D399' : '#FACC15'}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                      filter="url(#glowGold)"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      strokeDasharray="8 10"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </g>
            );
          })}

          {/* Subtle blooming pink-and-gold lotus blossoms across the central pond */}
          {POND_LOTUSES.map((lotus, idx) => (
            <g key={`pond-lotus-${idx}`} transform={`translate(${lotus.x}, ${lotus.y})`}>
              <LotusBlossom scale={lotus.scale} />
            </g>
          ))}

          {/* Sleek directional chevron indicators on valid forward moves */}
          {validNextNodeIds.map((targetId) => {
            const target = NODE_MAP[targetId];
            if (!activeNode || !target) return null;
            const { mx, my, angle } = getCurvedArrow(activeNode, target);
            return (
              <g
                key={`arrow-${activeNode.id}-${target.id}`}
                transform={`translate(${mx}, ${my}) rotate(${angle})`}
                className="pointer-events-none"
                filter="url(#labelShadow)"
              >
                <polygon
                  points="-11,-11 14,0 -11,11 -5,0"
                  fill={freeWalkMode ? '#10B981' : '#E11D48'}
                  stroke="#FEF08A"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {/* ================= 29 NODES: REAL CRAFT PHOTOS (NO CARTOON LOGOS) ================= */}
          {BOARD_NODES.map((node: BoardNode, nodeIdx: number) => {
            const isValidNext = validSet.has(node.id);
            const isStartNode = node.id === 'O0'; // Top-Left corner
            const isGoalNode = node.id === 'O6'; // Bottom-Right corner (exact opposite!)
            const isVillageClickable = node.type === 'village' && !!node.craftId;
            const craftColor =
              node.type === 'village' && node.category
                ? CRAFT_META[node.category].color
                : '#D4A442';

            const handleClick = () => {
              if (isValidNext) {
                onSelectNextNode(node.id);
              } else if (isVillageClickable && node.craftId) {
                onInspectVillage(node.craftId);
              }
            };

            return (
              <g
                key={node.id}
                data-board-node="true"
                transform={`translate(${node.x}, ${node.y})`}
                onClick={isValidNext || isVillageClickable ? handleClick : undefined}
                className={isValidNext || isVillageClickable ? 'cursor-pointer' : ''}
                role={isValidNext || isVillageClickable ? 'button' : undefined}
                tabIndex={isValidNext || isVillageClickable ? 0 : undefined}
                aria-label={isValidNext ? `Đi tới ${node.label}` : node.label}
                onKeyDown={
                  isValidNext || isVillageClickable
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleClick();
                        }
                      }
                    : undefined
                }
              >
                {/* Opposite corner auras for unmistakable Start vs Finish */}
                {isStartNode && (
                  <circle r="96" fill="url(#startEmeraldAura)" className="pointer-events-none" />
                )}
                {isGoalNode && (
                  <circle r="102" fill="url(#goalCrimsonAura)" className="pointer-events-none" />
                )}

                {/* Pulsing ring when node is reachable this turn */}
                {isValidNext && (
                  <circle
                    r={node.type === 'event' ? 38 : 58}
                    fill={freeWalkMode ? 'rgba(52, 211, 153, 0.22)' : 'rgba(250, 204, 21, 0.26)'}
                    stroke={freeWalkMode ? '#6EE7B7' : '#FEF08A'}
                    strokeWidth="4"
                    className="animate-token-pulse"
                  />
                )}

                {node.type === 'village' ? (
                  <g filter="url(#nodeShadow)">
                    {/* Refined double brushed-gold photo medallion holding a REAL craft village photograph */}
                    <circle
                      cy="-2"
                      r="46"
                      fill="#0B1914"
                      stroke={isValidNext ? '#FEF08A' : '#E6BF5E'}
                      strokeWidth={isValidNext ? '4' : '2.4'}
                    />
                    <image
                      href={getVillagePhoto(node, nodeIdx)}
                      x="-42"
                      y="-44"
                      width="84"
                      height="84"
                      clipPath="url(#clip-village-photo)"
                      preserveAspectRatio="xMidYMid slice"
                    />
                    {/* Fine inner craft-category ring */}
                    <circle
                      cy="-2"
                      r="42"
                      fill="none"
                      stroke={craftColor}
                      strokeWidth="2.2"
                      strokeOpacity="0.92"
                    />

                    {/* Refined dark-obsidian & gold nameplate */}
                    <g filter="url(#labelShadow)" transform="translate(0, 44)">
                      <rect
                        x="-72"
                        y="-11"
                        width="144"
                        height="32"
                        rx="7"
                        fill={isValidNext ? '#FEF3C7' : '#0B1814'}
                        fillOpacity="0.94"
                        stroke={isValidNext ? '#F59E0B' : '#E6BF5E'}
                        strokeWidth={isValidNext ? '2.4' : '1.4'}
                      />
                      <text
                        y="2"
                        textAnchor="middle"
                        fill={isValidNext ? '#1C1006' : '#FBF7EE'}
                        fontSize="11.5"
                        fontWeight="800"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {node.label}
                      </text>
                      <text
                        y="15"
                        textAnchor="middle"
                        fill={isValidNext ? '#B45309' : '#E6BF5E'}
                        fontSize="9.4"
                        fontWeight="600"
                      >
                        {node.sublabel}
                      </text>
                    </g>
                  </g>
                ) : node.type === 'hub' ? (
                  <g filter="url(#nodeShadow)">
                    {/* Flanking blooming lotus blossoms on Start & Goal hubs */}
                    {(isStartNode || isGoalNode) && (
                      <>
                        <g transform="translate(-54, 18)">
                          <LotusBlossom scale={0.95} />
                        </g>
                        <g transform="translate(54, 18)">
                          <LotusBlossom scale={0.95} />
                        </g>
                      </>
                    )}

                    {/* Real Golden Lotus Coin photo medallion for hubs */}
                    <circle
                      cy="-2"
                      r="39"
                      fill={isStartNode ? '#064E3B' : isGoalNode ? '#7F1D1D' : '#1B2D26'}
                      stroke={isStartNode ? '#6EE7B7' : isGoalNode ? '#FDE047' : '#E6BF5E'}
                      strokeWidth={isStartNode || isGoalNode ? '3.8' : '2.4'}
                    />
                    <image
                      href={LOTUS_COIN_IMAGE}
                      x="-34"
                      y="-36"
                      width="68"
                      height="68"
                      clipPath="url(#clip-lotus-coin)"
                      preserveAspectRatio="xMidYMid slice"
                    />
                    <circle
                      cy="-2"
                      r="34"
                      fill="none"
                      stroke={isStartNode ? '#6EE7B7' : isGoalNode ? '#FDE047' : '#E6BF5E'}
                      strokeWidth="1.8"
                    />

                    {/* Refined nameplate */}
                    <g filter="url(#labelShadow)" transform="translate(0, 42)">
                      <rect
                        x="-76"
                        y="-11"
                        width="152"
                        height="32"
                        rx="7"
                        fill={isStartNode ? '#064E3B' : isGoalNode ? '#7F1D1D' : '#0B1814'}
                        fillOpacity="0.96"
                        stroke={isStartNode ? '#6EE7B7' : isGoalNode ? '#FDE047' : '#E6BF5E'}
                        strokeWidth={isStartNode || isGoalNode ? '2.4' : '1.4'}
                      />
                      <text y="2" textAnchor="middle" fill="#FFFBEB" fontSize="11.5" fontWeight="800">
                        {isStartNode ? 'Cổng Tây Bắc' : isGoalNode ? 'Đích Đông Nam' : node.label}
                      </text>
                      <text
                        y="15"
                        textAnchor="middle"
                        fill={isStartNode ? '#6EE7B7' : isGoalNode ? '#FDE047' : '#E6BF5E'}
                        fontSize="9.4"
                        fontWeight="700"
                      >
                        {isStartNode ? 'Điểm Xuất Phát' : isGoalNode ? 'Về Đích · 3 Nhiệm Vụ' : 'Trạm Giao Thoa'}
                      </text>
                    </g>
                  </g>
                ) : (
                  <g filter="url(#nodeShadow)">
                    <circle
                      cy="0"
                      r="25"
                      fill="#16213E"
                      stroke={isValidNext ? '#FEF08A' : '#E6BF5E'}
                      strokeWidth={isValidNext ? '3.5' : '2'}
                    />
                    <text
                      y="9"
                      textAnchor="middle"
                      fill="#F4D986"
                      fontSize="24"
                      fontWeight="800"
                      fontFamily="Bricolage Grotesque, sans-serif"
                    >
                      ?
                    </text>
                    <g transform="translate(0, 32)">
                      <rect
                        x="-32"
                        y="-8"
                        width="64"
                        height="16"
                        rx="5"
                        fill="#0B1814"
                        fillOpacity="0.92"
                        stroke="#E6BF5E"
                        strokeWidth="1"
                      />
                      <text y="3.5" textAnchor="middle" fill="#F4D986" fontSize="9" fontWeight="700">
                        Sự kiện
                      </text>
                    </g>
                  </g>
                )}

                {/* UNMISTAKABLE TOP-LEFT START BANNER (OPPOSITE OF FINISH) */}
                {isStartNode && (
                  <g transform="translate(0, -68)" filter="url(#labelShadow)">
                    <rect
                      x="-64"
                      y="-14"
                      width="128"
                      height="26"
                      rx="7"
                      fill="#059669"
                      stroke="#FDE68A"
                      strokeWidth="2.2"
                    />
                    <text y="3" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900" letterSpacing="0.8">
                      ★ XUẤT PHÁT
                    </text>
                  </g>
                )}

                {/* UNMISTAKABLE BOTTOM-RIGHT FINISH BANNER (OPPOSITE OF START) */}
                {isGoalNode && (
                  <g transform="translate(0, -68)" filter="url(#labelShadow)">
                    <rect
                      x="-74"
                      y="-14"
                      width="148"
                      height="26"
                      rx="7"
                      fill="#B91C1C"
                      stroke="#FDE047"
                      strokeWidth="2.4"
                    />
                    <text y="3" textAnchor="middle" fill="#FEF08A" fontSize="11.5" fontWeight="900" letterSpacing="0.7">
                      ♛ ĐÍCH ĐẾN · 3 NV
                    </text>
                  </g>
                )}

                {/* Action indicator above reachable destinations */}
                {isValidNext && !isStartNode && !isGoalNode && (
                  <g transform="translate(0, -64)" filter="url(#labelShadow)">
                    <rect
                      x="-36"
                      y="-11"
                      width="72"
                      height="21"
                      rx="10"
                      fill={freeWalkMode ? '#059669' : '#B91C1C'}
                      stroke="#FDE047"
                      strokeWidth="1.8"
                    />
                    <text y="3" textAnchor="middle" fill="#FFFBEB" fontSize="10.5" fontWeight="800">
                      {freeWalkMode ? 'Dạo tới' : 'Đi tới ›'}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* ================= CRISP HIGH-CONTRAST 3D FIGURINE TOKENS ================= */}
          {players.map((p) => {
            const node = NODE_MAP[p.nodeId];
            if (!node) return null;
            const occupants = tokensByNode[p.nodeId] ?? [];
            const idxInNode = occupants.findIndex((o) => o.id === p.id);
            const spacing = 54;
            const offsetX = (idxInNode - (occupants.length - 1) / 2) * spacing;
            const offsetY = node.type === 'event' ? -44 : -48;
            const tx = node.x + offsetX;
            const ty = node.y + offsetY;
            const char = CHARACTERS.find((c) => c.id === p.characterId) ?? CHARACTERS[0];
            const isActive = p.id === activePlayerId;

            return (
              <g
                key={p.id}
                style={{
                  transform: `translate(${tx}px, ${ty}px)`,
                  transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                filter="url(#nodeShadow)"
              >
                <ellipse
                  cx="0"
                  cy={isActive ? 34 : 28}
                  rx={isActive ? 26 : 21}
                  ry="7.5"
                  fill="rgba(6, 12, 10, 0.52)"
                />
                {isActive && (
                  <circle
                    r="35"
                    fill="none"
                    stroke="#FDE047"
                    strokeWidth="4"
                    className="animate-token-pulse"
                  />
                )}
                <circle
                  r={isActive ? 28 : 22}
                  fill="#0A1914"
                  stroke={isActive ? '#FDE047' : '#FBF7EE'}
                  strokeWidth={isActive ? 3.8 : 2.6}
                />
                <circle
                  r={isActive ? 25 : 19}
                  fill={char.color}
                  fillOpacity="0.42"
                />
                <image
                  href={tokenSnapshots[char.id] ?? char.avatar}
                  x="-24"
                  y="-24"
                  width="48"
                  height="48"
                  clipPath={`url(#clip-token-${char.id})`}
                  preserveAspectRatio="xMidYMid meet"
                  transform={isActive ? 'scale(1)' : 'scale(0.76)'}
                />
                <rect
                  x="-38"
                  y={isActive ? 22 : 17}
                  width="76"
                  height="18"
                  rx="6"
                  fill={isActive ? '#991B1B' : '#081512'}
                  stroke={isActive ? '#FDE047' : '#E6BF5E'}
                  strokeWidth="1.4"
                />
                <text
                  y={isActive ? 34.5 : 29.5}
                  textAnchor="middle"
                  fill="#FFFBEB"
                  fontSize="10.2"
                  fontWeight="800"
                >
                  {p.name.slice(0, 10)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Compact 4-Region Vietnam Map Switcher */}
      {onChangeMap && (
        <div
          className="fixed left-3 top-14 z-20 flex items-center gap-1 rounded-xl border border-[#E6BF5E]/40 bg-[#081512]/90 p-1 shadow-[0_8px_24px_rgba(0,0,0,0.45)] sm:left-4"
          role="group"
          aria-label="Chọn bản đồ vùng miền"
        >
          {MAP_REGIONS.map((region) => {
            const isActive = region.id === activeMap.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => onChangeMap(region.id)}
                title={region.subtitle}
                className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#F4D986] to-[#D4A442] text-[#091512] shadow-sm'
                    : 'text-[#E6DEC8]/85 hover:bg-white/10 hover:text-[#F4D986]'
                }`}
              >
                <img
                  src={region.image}
                  alt={region.name}
                  referrerPolicy="no-referrer"
                  className="h-4 w-4 rounded-sm object-cover ring-1 ring-black/30"
                />
                <span className="hidden md:inline">{region.name}</span>
                <span className="md:hidden">{region.shortName}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Refined Luxury Map Legend with real Lotus Coin photo */}
      <div className="pointer-events-none fixed bottom-3 left-3 z-20 hidden flex-wrap items-center gap-3 rounded-xl border border-[#E6BF5E]/40 bg-[#081512]/90 px-3.5 py-1.5 text-[11px] font-semibold text-[#F4EBD7] shadow-[0_8px_24px_rgba(0,0,0,0.45)] sm:flex">
        <span className="inline-flex items-center gap-1.5">
          <img
            src={LOTUS_COIN_IMAGE}
            alt="Ấn Hoa Sen"
            referrerPolicy="no-referrer"
            className="h-4 w-4 rounded-full object-cover ring-1 ring-[#F4D986]"
          />
          Ấn Hoa Sen
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          Xuất phát (Tây Bắc)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500 ring-1 ring-yellow-300" />
          Đích đến (Đông Nam · 3 NV)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E6BF5E]" />
          19 Làng nghề
        </span>
      </div>

      {/* Floating Camera Controls */}
      <div className="fixed right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-1.5 rounded-xl border border-[#E6BF5E]/35 bg-[#081512]/90 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] sm:right-4">
        <button
          type="button"
          onClick={handleZoomIn}
          title="Phóng to"
          aria-label="Phóng to"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#F4D986] transition-colors hover:bg-white/10"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          title="Thu nhỏ"
          aria-label="Thu nhỏ"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#F4D986] transition-colors hover:bg-white/10"
        >
          <Minus className="h-4 w-4" />
        </button>
        <div className="my-0.5 h-px bg-[#E6BF5E]/25" aria-hidden="true" />
        <button
          type="button"
          onClick={handleCenterOnCharacter}
          title="Tới vị trí nhân vật"
          aria-label="Tới vị trí nhân vật"
          className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
            followMode && !isOverview
              ? 'bg-[#E6BF5E] text-[#091512]'
              : 'text-[#F4D986] hover:bg-white/10'
          }`}
        >
          <Crosshair className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleToggleOverview}
          title="Xem toàn cảnh 19 làng nghề"
          aria-label="Xem toàn cảnh 19 làng nghề"
          className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
            isOverview ? 'bg-[#E6BF5E] text-[#091512]' : 'text-[#F4D986] hover:bg-white/10'
          }`}
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {/* Step / Branch Prompt */}
      {stepsLeft > 0 && !freeWalkMode && (
        <div className="pointer-events-none fixed left-1/2 top-16 z-20 -translate-x-1/2 rounded-lg border border-[#E6BF5E]/70 bg-[#081512]/92 px-4 py-1.5 text-xs font-bold text-[#F4D986] shadow-[0_10px_28px_rgba(0,0,0,0.45)] whitespace-nowrap">
          Còn {stepsLeft} bước ·{' '}
          {validNextNodeIds.length > 1
            ? 'Chọn ngã rẽ có mũi tên'
            : 'Nhấp làng có mũi tên để đi tiếp'}
        </div>
      )}

      {freeWalkMode && (
        <div className="pointer-events-none fixed left-1/2 top-16 z-20 -translate-x-1/2 rounded-lg border border-emerald-400/60 bg-[#081C15]/92 px-4 py-1.5 text-xs font-bold text-emerald-200 shadow-[0_10px_28px_rgba(0,0,0,0.45)] whitespace-nowrap">
          Dạo làng tự do · Phím mũi tên / WASD hoặc nhấp ô xanh để thăm 19 làng nghề
        </div>
      )}
    </div>
  );
}
