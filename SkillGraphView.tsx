import { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  CheckCircle2,
  GitBranch,
  Maximize2,
  ShieldCheck,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  CareerOSState,
  CareerProgressState,
  CareerReport,
  WorkspaceView,
} from '../types/career';

interface SkillGraphViewProps {
  report: CareerReport;
  progress: CareerProgressState;
  osState: CareerOSState;
  onToggleSkillBridged: (skill: string) => void;
  onNavigate: (view: WorkspaceView) => void;
}

interface GraphNode {
  id: string;
  label: string;
  tier: 'baseline' | 'gap' | 'role';
  x: number;
  y: number;
  status: 'verified' | 'baseline' | 'bridged' | 'critical' | 'high' | 'moderate' | 'role';
  meta: string;
  hours?: number;
}

interface GraphEdge {
  from: string;
  to: string;
  kind: 'unlocks' | 'feeds';
}

const PIVOT_ROLES: { title: string; domain: string; requiredSkills: string[]; avgComp: string }[] = [
  {
    title: 'Applied AI Systems Engineer',
    domain: 'AI & Backend',
    requiredSkills: ['Python', 'TypeScript', 'SQL', 'LLM Evaluation & Guardrails', 'Docker & CI/CD Pipelines', 'Automated API Testing'],
    avgComp: '₹12L–₹22L',
  },
  {
    title: 'Full-Stack Product Engineer',
    domain: 'Web & Product',
    requiredSkills: ['React', 'TypeScript', 'Git', 'SQL', 'PostgreSQL Indexing', 'Docker & CI/CD Pipelines'],
    avgComp: '₹10L–₹18L',
  },
  {
    title: 'Data & Analytics Engineer',
    domain: 'Data Platforms',
    requiredSkills: ['Python', 'SQL', 'PostgreSQL Indexing', 'Data Visualization', 'Statistics', 'Git'],
    avgComp: '₹9L–₹17L',
  },
  {
    title: 'HealthTech UX & Product Designer',
    domain: 'Design & Healthcare',
    requiredSkills: ['Digital Drawing', 'Figma UI Prototyping', 'Structured User Research', 'Presentation Design', 'Basic Python'],
    avgComp: '₹8L–₹16L',
  },
  {
    title: 'Bioinformatics & Medical AI Analyst',
    domain: 'Biotech & AI',
    requiredSkills: ['Basic Python', 'Python', 'Biology Diagrams', 'Statistics', 'SQL', 'Python Data Storytelling'],
    avgComp: '₹7L–₹15L',
  },
  {
    title: 'Cloud & DevOps Platform Engineer',
    domain: 'Infrastructure',
    requiredSkills: ['Git', 'Python', 'Docker & CI/CD Pipelines', 'Linux & Networking', 'Automated API Testing', 'Terraform'],
    avgComp: '₹10L–₹20L',
  },
];

export function SkillGraphView({
  report,
  progress,
  osState,
  onToggleSkillBridged,
  onNavigate,
}: SkillGraphViewProps) {
  const [zoom, setZoom] = useState(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [pivotRoleTitle, setPivotRoleTitle] = useState<string>(PIVOT_ROLES[0].title);

  const verifiedSet = useMemo(
    () => new Set(osState.verifiedProofs.map((p) => p.skill.toLowerCase())),
    [osState.verifiedProofs]
  );
  const bridgedSet = useMemo(
    () => new Set(progress.bridgedSkills.map((s) => s.toLowerCase())),
    [progress.bridgedSkills]
  );

  // Build layered 3-column DAG: Column 1 Baseline Skills -> Column 2 Skill Gaps -> Column 3 Target Career Paths
  const { nodes, edges } = useMemo(() => {
    const baseSkills = report.intakeSnapshot.currentSkills.slice(0, 6);
    const gapSkills = report.skillGaps.slice(0, 6);
    const paths = report.careerPaths.slice(0, 3);

    const outNodes: GraphNode[] = [];
    const outEdges: GraphEdge[] = [];

    const colY = (index: number, total: number) => {
      const span = 400;
      if (total <= 1) return 240;
      return 60 + (index * span) / (total - 1);
    };

    baseSkills.forEach((skill, idx) => {
      const isVerified = verifiedSet.has(skill.toLowerCase());
      outNodes.push({
        id: `base-${idx}`,
        label: skill,
        tier: 'baseline',
        x: 115,
        y: colY(idx, baseSkills.length),
        status: isVerified ? 'verified' : 'baseline',
        meta: isVerified ? 'Cryptographically Verified via Proof Studio' : 'Active baseline skill',
      });
    });

    gapSkills.forEach((gap, idx) => {
      const isVerified = verifiedSet.has(gap.skill.toLowerCase());
      const isBridged = bridgedSet.has(gap.skill.toLowerCase());
      outNodes.push({
        id: `gap-${idx}`,
        label: gap.skill,
        tier: 'gap',
        x: 450,
        y: colY(idx, gapSkills.length),
        status: isVerified ? 'verified' : isBridged ? 'bridged' : gap.priority,
        meta: `${gap.currentLevel} → ${gap.targetLevel} · ${gap.estimatedHoursToBridge}h bridge · ${gap.reason}`,
        hours: gap.estimatedHoursToBridge,
      });

      // Connect 1-2 baseline foundations into each gap
      if (baseSkills.length > 0) {
        const b1 = idx % baseSkills.length;
        outEdges.push({ from: `base-${b1}`, to: `gap-${idx}`, kind: 'feeds' });
        if (baseSkills.length > 1) {
          const b2 = (idx + 1) % baseSkills.length;
          outEdges.push({ from: `base-${b2}`, to: `gap-${idx}`, kind: 'feeds' });
        }
      }
    });

    paths.forEach((path, idx) => {
      outNodes.push({
        id: `role-${idx}`,
        label: path.title,
        tier: 'role',
        x: 795,
        y: colY(idx, paths.length),
        status: 'role',
        meta: `Fit ${path.fitScore}/100 · ${path.typicalCompensationRange || path.roleCategory} · ${path.firstMilestone}`,
      });

      // Connect matching/top gaps into roles
      gapSkills.forEach((g, gIdx) => {
        const matchesCore = path.coreSkillsRequired.some(
          (c) =>
            c.toLowerCase().includes(g.skill.toLowerCase().split(' ')[0]) ||
            g.skill.toLowerCase().includes(c.toLowerCase().split(' ')[0])
        );
        if (matchesCore || idx === 0 || gIdx % paths.length === idx) {
          outEdges.push({ from: `gap-${gIdx}`, to: `role-${idx}`, kind: 'unlocks' });
        }
      });
    });

    return { nodes: outNodes, edges: outEdges };
  }, [report, verifiedSet, bridgedSet]);

  const activeNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? nodes.find((n) => n.tier === 'gap') ?? nodes[0],
    [nodes, selectedNodeId]
  );

  const connectedIds = useMemo(() => {
    const set = new Set<string>();
    if (!activeNode) return set;
    set.add(activeNode.id);
    for (const e of edges) {
      if (e.from === activeNode.id) set.add(e.to);
      if (e.to === activeNode.id) set.add(e.from);
    }
    return set;
  }, [activeNode, edges]);

  // What-If Career Pivot Calculator
  const pivotAnalysis = useMemo(() => {
    const target = PIVOT_ROLES.find((r) => r.title === pivotRoleTitle) ?? PIVOT_ROLES[0];
    const ownedPool = [
      ...report.intakeSnapshot.currentSkills,
      ...progress.bridgedSkills,
      ...osState.verifiedProofs.map((p) => p.skill),
    ].map((s) => s.toLowerCase());

    const transferable: string[] = [];
    const missing: string[] = [];

    for (const req of target.requiredSkills) {
      const reqLower = req.toLowerCase();
      const firstToken = reqLower.split(/[\s/]+/)[0];
      const hasMatch = ownedPool.some(
        (owned) => owned.includes(reqLower) || reqLower.includes(owned) || (firstToken.length >= 3 && owned.includes(firstToken))
      );
      if (hasMatch) transferable.push(req);
      else missing.push(req);
    }

    const transferPct = Math.round((transferable.length / Math.max(1, target.requiredSkills.length)) * 100);
    const estHours = missing.length * 12;
    const estWeeks = Math.max(1, Math.ceil(estHours / Math.max(4, report.intakeSnapshot.weeklyHoursAvailable)));

    return { target, transferable, missing, transferPct, estHours, estWeeks };
  }, [pivotRoleTitle, report, progress.bridgedSkills, osState.verifiedProofs]);

  const nodeColors = (status: GraphNode['status']) => {
    switch (status) {
      case 'verified':
        return { fill: '#ecfdf5', stroke: '#059669', text: '#065f46', badge: 'VERIFIED' };
      case 'baseline':
        return { fill: '#eff6ff', stroke: '#2563eb', text: '#1e40af', badge: 'BASELINE' };
      case 'bridged':
        return { fill: '#f0fdf4', stroke: '#16a34a', text: '#166534', badge: 'BRIDGED' };
      case 'critical':
        return { fill: '#fff1f2', stroke: '#e11d48', text: '#9f1239', badge: 'CRITICAL GAP' };
      case 'high':
        return { fill: '#fffbeb', stroke: '#d97706', text: '#92400e', badge: 'HIGH GAP' };
      case 'moderate':
        return { fill: '#f8fafc', stroke: '#64748b', text: '#334155', badge: 'GAP' };
      case 'role':
        return { fill: '#0f172a', stroke: '#2563eb', text: '#ffffff', badge: 'TARGET ROLE' };
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
            <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
            Interactive Dependency DAG
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Skill Dependency Graph & What-If Pivot Map
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Click any node to trace prerequisite dependencies and unlocked roles. Verify skills in Proof Studio to light nodes emerald.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="font-mono-tabular px-2 text-xs font-semibold text-slate-700">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset zoom"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Interactive SVG DAG Canvas */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 text-[11px] font-medium text-slate-600">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Verified Proof</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Baseline</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Critical Gap</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> High Gap</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-900" /> Unlocked Role</span>
          </div>
          <span>Click any node to inspect prerequisite paths</span>
        </div>

        <div className="overflow-x-auto bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:18px_18px] p-4">
          <svg
            viewBox="0 0 940 500"
            className="mx-auto block transition-transform duration-200 origin-top-left"
            style={{ width: `${Math.round(940 * zoom)}px`, minWidth: '720px', height: `${Math.round(500 * zoom)}px` }}
            role="img"
            aria-label="Interactive Skill Dependency Graph"
          >
            {/* Column headers */}
            <text x="115" y="26" textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="700">
              01 · YOUR FOUNDATIONS
            </text>
            <text x="450" y="26" textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="700">
              02 · SKILL GAPS & BRIDGES
            </text>
            <text x="795" y="26" textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="700">
              03 · UNLOCKED CAREER PATHS
            </text>

            {/* Curved dependency edges */}
            {edges.map((edge, i) => {
              const from = nodes.find((n) => n.id === edge.from);
              const to = nodes.find((n) => n.id === edge.to);
              if (!from || !to) return null;
              const highlighted =
                activeNode && (edge.from === activeNode.id || edge.to === activeNode.id);
              const x1 = from.x + 95;
              const y1 = from.y;
              const x2 = to.x - 105;
              const y2 = to.y;
              const cx = (x1 + x2) / 2;
              return (
                <path
                  key={`${edge.from}-${edge.to}-${i}`}
                  d={`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke={highlighted ? '#2563eb' : '#cbd5e1'}
                  strokeWidth={highlighted ? 2.6 : 1.3}
                  strokeDasharray={edge.kind === 'unlocks' && !highlighted ? '4 4' : undefined}
                  opacity={activeNode && !highlighted ? 0.3 : 0.95}
                />
              );
            })}

            {/* Interactive Nodes */}
            {nodes.map((node) => {
              const style = nodeColors(node.status);
              const isSelected = activeNode?.id === node.id;
              const isConnected = connectedIds.has(node.id);
              const w = node.tier === 'role' ? 215 : 196;
              const h = 50;
              const label = node.label.length > 25 ? `${node.label.slice(0, 24)}…` : node.label;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x - w / 2}, ${node.y - h / 2})`}
                  onClick={() => setSelectedNodeId(node.id)}
                  className="cursor-pointer"
                  opacity={activeNode && !isConnected ? 0.45 : 1}
                >
                  <rect
                    width={w}
                    height={h}
                    rx={12}
                    fill={style.fill}
                    stroke={isSelected ? '#1d4ed8' : style.stroke}
                    strokeWidth={isSelected ? 3 : 1.6}
                  />
                  <text x={12} y={18} fill={style.text} fontSize="9" fontWeight="700" opacity={0.8}>
                    {style.badge}
                  </text>
                  <text x={12} y={36} fill={style.text} fontSize="12" fontWeight="700">
                    {label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Node Inspector */}
        {activeNode && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase text-blue-800">
                  Selected {activeNode.tier}
                </span>
                <h2 className="font-display text-base font-bold text-slate-900">
                  {activeNode.label}
                </h2>
              </div>
              <p className="text-xs text-slate-600">{activeNode.meta}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeNode.tier === 'gap' && (
                <button
                  type="button"
                  onClick={() => onToggleSkillBridged(activeNode.label)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  {bridgedSet.has(activeNode.label.toLowerCase()) ? 'Marked Bridged' : 'Mark Skill Bridged'}
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('proof')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verify in Proof Studio
              </button>
            </div>
          </div>
        )}
      </section>

      {/* What-If Career Pivot Simulator */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                What-If Career Pivot Simulator
              </h2>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Simulate switching into another career family before committing—calculates exact skill transfer and realistic weeks at {report.intakeSnapshot.weeklyHoursAvailable} hrs/week.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PIVOT_ROLES.map((r) => (
              <button
                key={r.title}
                type="button"
                onClick={() => setPivotRoleTitle(r.title)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  pivotRoleTitle === r.title
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {r.title}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
            <p className="text-xs font-medium text-slate-500">Skill Transferability</p>
            <p className="font-mono-tabular text-3xl font-bold text-blue-600">
              {pivotAnalysis.transferPct}%
            </p>
            <p className="text-xs text-slate-600">
              {pivotAnalysis.transferable.length} of {pivotAnalysis.target.requiredSkills.length} core skills carry over immediately.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
            <p className="text-xs font-medium text-slate-500">Estimated Pivot Time</p>
            <p className="font-mono-tabular text-3xl font-bold text-slate-900">
              {pivotAnalysis.estWeeks} wks
            </p>
            <p className="text-xs text-slate-600">
              ~{pivotAnalysis.estHours} focused hours at {report.intakeSnapshot.weeklyHoursAvailable} hrs/week.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
            <p className="text-xs font-medium text-slate-500">Typical Entry Band</p>
            <p className="font-mono-tabular text-2xl font-bold text-emerald-700">
              {pivotAnalysis.target.avgComp}
            </p>
            <p className="text-xs text-slate-600">Domain: {pivotAnalysis.target.domain}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
            <p className="font-semibold text-emerald-900 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Transferable Skills You Already Own ({pivotAnalysis.transferable.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {pivotAnalysis.transferable.length > 0 ? (
                pivotAnalysis.transferable.map((s) => (
                  <span key={s} className="rounded-full bg-white border border-emerald-200 px-2.5 py-1 font-medium text-emerald-800">
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-emerald-800">Fresh track—build foundational overlap first.</span>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-2">
            <p className="font-semibold text-amber-900">
              Bridge Skills Required ({pivotAnalysis.missing.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {pivotAnalysis.missing.length > 0 ? (
                pivotAnalysis.missing.map((s) => (
                  <span key={s} className="rounded-full bg-white border border-amber-200 px-2.5 py-1 font-medium text-amber-900">
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-amber-900">Zero missing baseline skills—ready to apply!</span>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
