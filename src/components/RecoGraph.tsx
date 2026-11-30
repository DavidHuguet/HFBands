import { useEffect, useMemo, useRef, useState } from "react";
import {
  forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation,
  type Simulation, type SimulationNodeDatum,
} from "d3-force";
import type { Reco, ProgrammeRow } from "../api";
import { colorFor } from "../theme";

interface GNode extends SimulationNodeDatum {
  id: string;
  style: string;
  degree: number;
  concertCount: number;
}
interface GLink {
  source: string | GNode;
  target: string | GNode;
  relation: string;
}

export function RecoGraph({ recos, programme, title = "Recommandations de groupes" }: {
  recos: Reco[]; programme?: ProgrammeRow[]; title?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const simRef = useRef<Simulation<GNode, GLink> | null>(null);
  const [nodes, setNodes] = useState<GNode[]>([]);
  const [links, setLinks] = useState<GLink[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const panRef = useRef<{ x: number; y: number } | null>(null);

  // Calculer le nombre de concerts par groupe
  const concertCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (programme) {
      for (const p of programme) {
        counts[p.nom_groupe] = (counts[p.nom_groupe] || 0) + 1;
      }
    }
    return counts;
  }, [programme]);

  const { initNodes, initLinks, styles } = useMemo(() => {
    const map = new Map<string, GNode>();
    const ls: GLink[] = [];
    const st = new Set<string>();
    for (const r of recos) {
      for (const [band, style] of [[r.band1, r.style1], [r.band2, r.style2]] as [string, string][]) {
        if (!map.has(band)) {
          map.set(band, { 
            id: band, 
            style, 
            degree: 0,
            concertCount: concertCounts[band] || 0
          });
          st.add(style);
        }
      }
      ls.push({ source: r.band1, target: r.band2, relation: r.relation });
      map.get(r.band1)!.degree++;
      map.get(r.band2)!.degree++;
    }
    return { initNodes: [...map.values()], initLinks: ls, styles: [...st].sort() };
  }, [recos, concertCounts]);

  useEffect(() => {
    const W = 900, H = 520;
    const sim = forceSimulation<GNode, GLink>(initNodes)
      .force("charge", forceManyBody().strength(-160))
      .force("link", forceLink<GNode, GLink>(initLinks).id((d) => d.id).distance(90).strength(0.4))
      .force("center", forceCenter(W / 2, H / 2))
      .force("collide", forceCollide<GNode>((d) => 6 + Math.sqrt(d.concertCount) * 2.5))
      .on("tick", () => {
        setNodes(initNodes.map((n) => ({ ...n, x: n.x, y: n.y })));
        setLinks(initLinks.map((l) => ({ ...l })));
      });
    simRef.current = sim;
    return () => { sim.stop(); simRef.current = null; };
  }, [initNodes, initLinks]);

  const neighbors = useMemo(() => {
    if (!selected) return new Set<string>();
    const s = new Set<string>([selected]);
    for (const l of links) {
      const a = typeof l.source === "string" ? l.source : l.source.id;
      const b = typeof l.target === "string" ? l.target : l.target.id;
      if (a === selected) s.add(b);
      if (b === selected) s.add(a);
    }
    return s;
  }, [selected, links]);

  const toXY = (v: number | undefined, half: number) => (v ?? half) * scale + pan.x;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide">{title}</h3>
        <div className="flex gap-2 text-[11px] flex-wrap">
          {styles.map((s) => (
            <span key={s} className="flex items-center gap-1 text-[#B8B8B8]">
              <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: colorFor(s) }} />
              {s}
            </span>
          ))}
        </div>
      </div>
      <svg
        ref={ref}
        viewBox="0 0 900 520"
        className="w-full h-[440px] bg-[#0A0A0A] rounded-lg cursor-grab"
        onWheel={(e) => setScale((s) => Math.min(3, Math.max(0.4, s * (e.deltaY < 0 ? 1.1 : 0.9))))}
        onMouseDown={(e) => { panRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y }; }}
        onMouseMove={(e) => {
          if (dragRef.current && simRef.current) {
            const n = initNodes.find((n) => n.id === dragRef.current?.id);
            if (n) {
              n.x = (e.clientX - pan.x - dragRef.current.dx) / scale;
              n.y = (e.clientY - pan.y - dragRef.current.dy) / scale;
              n.fx = n.x; n.fy = n.y;
              simRef.current.alpha(0.3).restart();
            }
          } else if (panRef.current) {
            setPan({ x: e.clientX - panRef.current.x, y: e.clientY - panRef.current.y });
          }
        }}
        onMouseUp={() => {
          if (dragRef.current) {
            const n = initNodes.find((n) => n.id === dragRef.current?.id);
            if (n) { n.fx = null; n.fy = null; }
          }
          dragRef.current = null; panRef.current = null;
        }}
        onMouseLeave={() => { dragRef.current = null; panRef.current = null; }}
      >
        {links.map((l, i) => {
          const a = typeof l.source === "string" ? l.source : l.source;
          const b = typeof l.target === "string" ? l.target : l.target;
          const an = a as GNode, bn = b as GNode;
          if (an.x == null || bn.x == null) return null;
          const aId = an.id, bId = bn.id;
          const active = !selected || (aId === selected || bId === selected);
          return (
            <line key={i}
              x1={toXY(an.x, 450)} y1={toXY(an.y, 260)}
              x2={toXY(bn.x, 450)} y2={toXY(bn.y, 260)}
              stroke={selected ? (active ? "#294EAA" : "#2A2A2A") : "#4A3A3A"}
              strokeWidth={active ? 1.5 : 0.8}
              opacity={active ? 0.85 : 0.25}
            />
          );
        })}
        {nodes.map((n) => {
          // Rayon proportionnel au nombre de concerts (min 5, max selon les données)
          const r = 5 + Math.sqrt(n.concertCount) * 2;
          const active = !selected || neighbors.has(n.id);
          return (
            <g key={n.id} transform={`translate(${toXY(n.x, 450)},${toXY(n.y, 260)})`}
              opacity={active ? 1 : 0.2}
              onMouseDown={(e) => {
                e.stopPropagation();
                dragRef.current = { id: n.id, dx: e.clientX - pan.x - (n.x ?? 0) * scale, dy: e.clientY - pan.y - (n.y ?? 0) * scale };
              }}
              onClick={() => setSelected((s) => (s === n.id ? null : n.id))}
              style={{ cursor: "pointer" }}>
              <circle r={r} fill={colorFor(n.style)} stroke={selected === n.id ? "#F5F5F5" : "#0A0A0A"} strokeWidth={selected === n.id ? 2 : 1} />
              {(active || selected === n.id) && (
                <text y={-r - 4} textAnchor="middle" fill="#DADADA" fontSize={10}>{n.id}</text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="text-[11px] text-[#8B8B8B] mt-2">
        {selected
          ? "Cliquez sur le nœud à nouveau pour désélectionner. Molette : zoom, cliquer-glisser : déplacer."
          : "Cliquez sur un groupe pour isoler ses recommandations. Molette : zoom, cliquer-glisser : déplacer."}
      </div>
    </div>
  );
}
