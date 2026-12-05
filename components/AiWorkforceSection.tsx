import React, { useState, useMemo, useEffect } from 'react';
import {
  Briefcase,
  ClipboardList,
  Users,
  Play,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  Copy,
  Check,
  Sparkles,
  X,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import {
  SUBORDINATE_AGENTS,
  DEPARTMENT_LIST,
  type AgentSkill,
  type ChiefOfStaffPlan,
  type DepartmentId,
  type SubordinateAgentMeta,
  type SubordinateTaskState,
} from '../shared/workforce';

interface AiWorkforceSectionProps {
  skills: AgentSkill[];
  externalGoal?: string;
}

type WorkflowStage = 'idle' | 'tier1' | 'tier2' | 'tier3' | 'done';

const PRESET_GOALS = [
  'Triển khai chiến dịch bán nhanh Biệt thự dân xây 4 tầng La Dương, Dương Nội, Hà Đông (198m², mặt tiền 13m, cách hồ 15m, hàng xóm KĐT Geleximco, tặng full nội thất gỗ cao cấp, sổ đỏ chính chủ, giá 21,5 tỷ giảm 6 tỷ) - Liên hệ 0399937887',
  'Xây dựng chiến dịch ra mắt Landing Page sản phẩm gia dụng HNCook trong hôm nay và tối ưu tỷ lệ chốt 100 đơn đầu tiên',
  'Thiết kế phễu Landing Page bán Khóa học AI thực chiến kèm chuỗi Email chăm sóc và chiến dịch quảng cáo đa kênh',
];

function createInitialTaskMap(): Record<string, SubordinateTaskState> {
  const map: Record<string, SubordinateTaskState> = {};
  for (const agent of SUBORDINATE_AGENTS) {
    map[agent.id] = {
      agentId: agent.id,
      assignedTask: agent.specialty,
      timeSlot: 'Chờ phân công',
      priority: 'Trung bình',
      expectedOutput: 'Đang chờ AI Quản lý dự án giao việc',
      status: 'idle',
      resultOutput: '',
    };
  }
  return map;
}

const AiWorkforceSection: React.FC<AiWorkforceSectionProps> = ({
  skills,
  externalGoal,
}) => {
  const [goal, setGoal] = useState<string>(PRESET_GOALS[0]);

  useEffect(() => {
    if (externalGoal && externalGoal.trim()) {
      setGoal(externalGoal);
    }
  }, [externalGoal]);
  const [stage, setStage] = useState<WorkflowStage>('idle');
  const [isRunningAll, setIsRunningAll] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [chiefPlan, setChiefPlan] = useState<ChiefOfStaffPlan | null>(null);
  const [pmSummary, setPmSummary] = useState<string>('');
  const [taskMap, setTaskMap] = useState<Record<string, SubordinateTaskState>>(
    createInitialTaskMap
  );

  const [selectedDept, setSelectedDept] = useState<'all' | DepartmentId>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAgent, setSelectedAgent] = useState<SubordinateAgentMeta | null>(null);
  const [isDeepRunning, setIsDeepRunning] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [copiedAgentId, setCopiedAgentId] = useState<string | null>(null);

  const activeSkillsCount = useMemo(
    () => skills.filter((s) => s.active).length,
    [skills]
  );

  const taskValues = useMemo(() => Object.values(taskMap), [taskMap]);
  const assignedCount = useMemo(
    () => taskValues.filter((t) => t.status !== 'idle').length,
    [taskValues]
  );
  const completedCount = useMemo(
    () => taskValues.filter((t) => t.status === 'completed').length,
    [taskValues]
  );
  const runningCount = useMemo(
    () => taskValues.filter((t) => t.status === 'running').length,
    [taskValues]
  );

  const runTier1ChiefOfStaff = async (currentGoal: string): Promise<ChiefOfStaffPlan> => {
    setStage('tier1');
    const res = await fetch('/api/workforce/chief-of-staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal: currentGoal, skills }),
    });
    const data = (await res.json()) as { plan?: ChiefOfStaffPlan; error?: string };
    if (!res.ok || !data.plan) {
      throw new Error(data.error || 'AI Chánh Văn Phòng không thể lập kế hoạch.');
    }
    setChiefPlan(data.plan);
    return data.plan;
  };

  const runTier2ProjectManager = async (
    currentGoal: string,
    plan: ChiefOfStaffPlan
  ): Promise<Record<string, SubordinateTaskState>> => {
    setStage('tier2');
    const res = await fetch('/api/workforce/project-manager', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal: currentGoal, plan, skills }),
    });
    const data = (await res.json()) as {
      pmSummary?: string;
      assignments?: Array<{
        agentId: string;
        assignedTask: string;
        timeSlot: string;
        priority: 'Cao' | 'Trung bình';
        expectedOutput: string;
      }>;
      error?: string;
    };

    if (!res.ok || !data.assignments) {
      throw new Error(data.error || 'AI Quản Lý Dự Án không thể phân công nhiệm vụ.');
    }

    setPmSummary(data.pmSummary || '');
    const nextMap: Record<string, SubordinateTaskState> = {};
    for (const a of data.assignments) {
      nextMap[a.agentId] = {
        agentId: a.agentId,
        assignedTask: a.assignedTask,
        timeSlot: a.timeSlot,
        priority: a.priority === 'Cao' ? 'Cao' : 'Trung bình',
        expectedOutput: a.expectedOutput,
        status: 'assigned',
        resultOutput: '',
      };
    }
    setTaskMap(nextMap);
    return nextMap;
  };

  const runTier3ExecuteAllAgents = async (
    currentGoal: string,
    currentTaskMap: Record<string, SubordinateTaskState>
  ) => {
    setStage('tier3');

    // Run 5 department batches (2 concurrent batches at a time for fast, reliable execution)
    const deptIds = DEPARTMENT_LIST.map((d) => d.id);

    const runDepartment = async (deptId: DepartmentId) => {
      const deptAgents = SUBORDINATE_AGENTS.filter((a) => a.departmentId === deptId);
      const deptIdsSet = new Set(deptAgents.map((a) => a.id));

      setTaskMap((prev) => {
        const updated = { ...prev };
        for (const id of deptIdsSet) {
          if (updated[id]) {
            updated[id] = { ...updated[id], status: 'running', errorMessage: undefined };
          }
        }
        return updated;
      });

      const payloadTasks = deptAgents.map((agent) => {
        const state = currentTaskMap[agent.id];
        return {
          agentId: agent.id,
          name: agent.name,
          specialty: agent.specialty,
          assignedTask: state?.assignedTask || agent.specialty,
          expectedOutput: state?.expectedOutput || `Kết quả từ ${agent.name}`,
        };
      });

      try {
        const res = await fetch('/api/workforce/execute-batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            goal: currentGoal,
            departmentId: deptId,
            tasks: payloadTasks,
            skills,
          }),
        });
        const data = (await res.json()) as {
          results?: Array<{ agentId: string; resultOutput: string }>;
          error?: string;
        };

        if (!res.ok || !data.results) {
          throw new Error(data.error || `Lỗi khi thực thi phòng ${deptId}`);
        }

        setTaskMap((prev) => {
          const updated = { ...prev };
          for (const item of data.results || []) {
            if (updated[item.agentId]) {
              updated[item.agentId] = {
                ...updated[item.agentId],
                status: 'completed',
                resultOutput: item.resultOutput,
              };
            }
          }
          return updated;
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Lỗi thực thi tác nhân';
        setTaskMap((prev) => {
          const updated = { ...prev };
          for (const id of deptIdsSet) {
            if (updated[id]) {
              updated[id] = { ...updated[id], status: 'error', errorMessage: msg };
            }
          }
          return updated;
        });
      }
    };

    // Execute in 2 waves: 3 departments + 2 departments for high speed without rate spikes
    await Promise.all([
      runDepartment(deptIds[0]),
      runDepartment(deptIds[1]),
      runDepartment(deptIds[2]),
    ]);
    await Promise.all([runDepartment(deptIds[3]), runDepartment(deptIds[4])]);

    setStage('done');
  };

  const handleRunFullHierarchy = async () => {
    const trimmed = goal.trim();
    if (!trimmed || isRunningAll) return;

    setErrorMessage(null);
    setIsRunningAll(true);
    setChiefPlan(null);
    setPmSummary('');
    setTaskMap(createInitialTaskMap());

    try {
      const plan = await runTier1ChiefOfStaff(trimmed);
      const assignedMap = await runTier2ProjectManager(trimmed, plan);
      await runTier3ExecuteAllAgents(trimmed, assignedMap);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Đã xảy ra lỗi khi điều hành đội ngũ AI.';
      setErrorMessage(msg);
      setStage('idle');
    } finally {
      setIsRunningAll(false);
    }
  };

  const handleDeepDiveAgent = async (agent: SubordinateAgentMeta) => {
    const taskState = taskMap[agent.id];
    if (!taskState || isDeepRunning) return;

    setIsDeepRunning(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/workforce/execute-single', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: goal.trim(),
          agent,
          assignedTask: taskState.assignedTask,
          expectedOutput: taskState.expectedOutput,
          skills,
        }),
      });
      const data = (await res.json()) as { detailedOutput?: string; error?: string };
      if (!res.ok || !data.detailedOutput) {
        throw new Error(data.error || 'Không thể chạy thực thi chuyên sâu.');
      }
      setTaskMap((prev) => ({
        ...prev,
        [agent.id]: {
          ...prev[agent.id],
          status: 'completed',
          detailedOutput: data.detailedOutput,
          resultOutput: prev[agent.id].resultOutput || data.detailedOutput.slice(0, 260),
        },
      }));
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Lỗi khi chạy thực thi chuyên sâu.'
      );
    } finally {
      setIsDeepRunning(false);
    }
  };

  const handleCopyFullReport = async () => {
    const lines: string[] = [
      `# BÁO CÁO ĐIỀU HÀNH ĐỘI NGŨ 52 AI AGENTS`,
      `Mục tiêu ngày: ${goal}`,
      '',
    ];

    if (chiefPlan) {
      lines.push(`## TẦNG 1: KẾ HOẠCH CẢ NGÀY (${chiefPlan.chiefRoleLabel || 'AI Chánh Văn Phòng'})`);
      lines.push(chiefPlan.executiveSummary);
      lines.push('');
      for (const tb of chiefPlan.timeBlocks || []) {
        lines.push(`- **${tb.timeRange} (${tb.period}) — ${tb.title}**: ${tb.objective}`);
      }
      lines.push('');
    }

    if (pmSummary) {
      lines.push(`## TẦNG 2: PHÂN CÔNG TỪ AI QUẢN LÝ DỰ ÁN`);
      lines.push(pmSummary);
      lines.push('');
    }

    lines.push(`## TẦNG 3: KẾT QUẢ THỰC THI TỪ 52 TÁC NHÂN AI`);
    for (const agent of SUBORDINATE_AGENTS) {
      const t = taskMap[agent.id];
      lines.push(`### ${agent.code} · ${agent.name} (${agent.departmentName})`);
      lines.push(`- Nhiệm vụ: ${t?.assignedTask || agent.specialty}`);
      lines.push(
        `- Kết quả: ${t?.detailedOutput || t?.resultOutput || 'Chưa thực thi'}`
      );
      lines.push('');
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleCopyAgentOutput = async (agentId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAgentId(agentId);
      setTimeout(() => setCopiedAgentId(null), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  const filteredAgents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return SUBORDINATE_AGENTS.filter((agent) => {
      if (selectedDept !== 'all' && agent.departmentId !== selectedDept) return false;
      if (!q) return true;
      const t = taskMap[agent.id];
      return (
        agent.name.toLowerCase().includes(q) ||
        agent.code.toLowerCase().includes(q) ||
        agent.specialty.toLowerCase().includes(q) ||
        (t?.assignedTask || '').toLowerCase().includes(q)
      );
    });
  }, [selectedDept, searchTerm, taskMap]);

  const statusText = (status: SubordinateTaskState['status']) => {
    switch (status) {
      case 'completed':
        return { label: 'Hoàn thành', cls: 'text-[#00F5A0]' };
      case 'running':
        return { label: 'Đang thực thi', cls: 'text-[#00D9E0]' };
      case 'assigned':
        return { label: 'Đã giao việc', cls: 'text-blue-400' };
      case 'error':
        return { label: 'Lỗi thực thi', cls: 'text-red-400' };
      default:
        return { label: 'Sẵn sàng', cls: 'text-gray-400' };
    }
  };

  return (
    <section id="ai-workforce" className="py-24 bg-[#111122] border-t border-slate-800/80">
      <div className="container mx-auto px-6 max-w-6xl">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <p className="text-sm font-medium text-[#00D9E0] tracking-wide mb-3">
            Hệ Thống Điều Hành Nhân Sự AI 3 Tầng · 52 Tác Nhân Thực Thi
          </p>
          <h2 className="text-3xl md:text-5xl font-extrabold uppercase font-montserrat text-white mb-5 [text-wrap:balance]">
            Giao Việc Cho <span className="text-gradient-primary">50+ Tác Nhân AI</span> Cấp Dưới
          </h2>
          <p className="text-base md:text-lg text-gray-300 leading-relaxed">
            Nhập mục tiêu trong ngày: AI Chánh Văn Phòng (Claude · Chief of Staff) lập lịch trình cả ngày, AI Quản Lý Dự Án chia việc, và 52 AI Agents trực tiếp thực thi theo bộ não Skill của bạn.
          </p>
        </div>

        {/* 3-Tier Architecture Overview Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div
            className={`p-5 rounded-xl border transition-colors ${
              stage === 'tier1'
                ? 'bg-[#161625] border-[#00D9E0]'
                : 'bg-[#161625] border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-[#00D9E0] uppercase tracking-wider">
                Tầng 01 · Lập kế hoạch
              </span>
              <Briefcase className="w-4 h-4 text-[#00D9E0]" />
            </div>
            <h3 className="font-montserrat font-bold text-white text-base">
              AI Chánh Văn Phòng (Claude)
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Hoạch định chiến lược, chia 4 khung giờ trong ngày và ra chỉ thị cho 5 phòng ban.
            </p>
          </div>

          <div
            className={`p-5 rounded-xl border transition-colors ${
              stage === 'tier2'
                ? 'bg-[#161625] border-[#00D9E0]'
                : 'bg-[#161625] border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
                Tầng 02 · Điều phối
              </span>
              <ClipboardList className="w-4 h-4 text-blue-400" />
            </div>
            <h3 className="font-montserrat font-bold text-white text-base">
              AI Quản Lý Dự Án (PM)
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Phân rã kế hoạch thành 52 nhiệm vụ cụ thể và bàn giao cho từng tác nhân AI.
            </p>
          </div>

          <div
            className={`p-5 rounded-xl border transition-colors ${
              stage === 'tier3' || stage === 'done'
                ? 'bg-[#161625] border-[#00F5A0]'
                : 'bg-[#161625] border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-[#00F5A0] uppercase tracking-wider tabular-nums">
                Tầng 03 · 52 AI Agents
              </span>
              <Users className="w-4 h-4 text-[#00F5A0]" />
            </div>
            <h3 className="font-montserrat font-bold text-white text-base">
              52 Tác Nhân AI Thực Thi
            </h3>
            <p className="text-xs text-gray-400 mt-1 tabular-nums">
              5 phòng ban thực chiến đồng loạt · Kết nối {activeSkillsCount} Skill trong bộ não.
            </p>
          </div>
        </div>

        {/* Daily Objective Command Box */}
        <div className="bg-[#161625] border border-slate-800 rounded-2xl p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
            <label
              htmlFor="daily-goal-input"
              className="text-sm font-semibold text-white font-montserrat"
            >
              Mục tiêu công việc cả ngày bạn muốn giao cho AI Chánh Văn Phòng & 52 cấp dưới:
            </label>
            <span className="text-xs text-gray-400 tabular-nums">
              Đang đồng bộ {activeSkillsCount} Skill từ bộ não · 52 Tác nhân sẵn sàng
            </span>
          </div>

          <textarea
            id="daily-goal-input"
            rows={2}
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="Ví dụ: Xây dựng phễu Landing Page và chiến dịch bán 100 đơn trong hôm nay..."
            className="w-full px-4 py-3 rounded-xl bg-[#0A0A1A] border border-slate-800 text-sm md:text-base text-white placeholder-gray-500 focus:outline-none focus:border-[#00D9E0] mb-3"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {PRESET_GOALS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isRunningAll}
                  onClick={() => setGoal(preset)}
                  className="px-3 py-1.5 rounded-lg text-xs text-gray-300 bg-[#0A0A1A] border border-slate-800 hover:border-slate-600 hover:text-white transition-colors disabled:opacity-50 text-left"
                >
                  Mẫu {idx + 1}: {preset.slice(0, 42)}...
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={isRunningAll || !goal.trim()}
              onClick={handleRunFullHierarchy}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#00D9E0] text-[#0A0A1A] font-extrabold text-sm md:text-base disabled:opacity-50 hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            >
              {isRunningAll ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {stage === 'tier1'
                      ? 'Tầng 1: Chánh văn phòng đang lập kế hoạch...'
                      : stage === 'tier2'
                      ? 'Tầng 2: PM đang chia việc cho 52 AI...'
                      : `Tầng 3: Đang thực thi (${completedCount}/52)...`}
                  </span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Giao Việc & Chạy Toàn Bộ 52 AI</span>
                </>
              )}
            </button>
          </div>

          {errorMessage && (
            <div className="mt-4 px-4 py-3 rounded-xl bg-red-950/50 border border-red-800/70 text-xs text-red-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Tier 1 Output: Chief of Staff Full-Day Plan */}
        {chiefPlan && (
          <div className="bg-[#161625] border border-slate-800 rounded-2xl p-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <p className="text-xs text-[#00D9E0] font-medium">
                  Tầng 01 · {chiefPlan.chiefRoleLabel || 'AI Chánh Văn Phòng (Claude · Chief of Staff)'}
                </p>
                <h3 className="font-montserrat font-bold text-xl text-white mt-1">
                  Kế Hoạch Công Việc Cả Ngày
                </h3>
              </div>
              <span className="text-xs text-gray-400 tabular-nums">
                {chiefPlan.timeBlocks?.length || 4} khung giờ · 5 chỉ thị phòng ban
              </span>
            </div>

            <p className="text-sm md:text-base text-gray-200 mt-4 leading-relaxed">
              {chiefPlan.executiveSummary}
            </p>

            {/* 4 Time Blocks */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              {(chiefPlan.timeBlocks || []).map((block, index) => (
                <div
                  key={block.id || index}
                  className="p-4 rounded-xl bg-[#0A0A1A] border border-slate-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#00D9E0] font-mono tabular-nums mb-2">
                      <span>{block.timeRange}</span>
                      <span className="text-gray-400 font-sans">{block.period}</span>
                    </div>
                    <h4 className="font-montserrat font-bold text-sm text-white mb-1.5">
                      {block.title}
                    </h4>
                    <p className="text-xs text-gray-400 leading-relaxed mb-3">
                      {block.objective}
                    </p>
                  </div>
                  <ul className="space-y-1 border-t border-slate-800/80 pt-2.5">
                    {(block.keyDeliverables || []).slice(0, 3).map((deliv, i) => (
                      <li key={i} className="text-xs text-gray-300 flex items-start gap-1.5">
                        <ArrowRight className="w-3 h-3 text-[#00F5A0] shrink-0 mt-0.5" />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Department Directives */}
            {chiefPlan.departmentDirectives && chiefPlan.departmentDirectives.length > 0 && (
              <div className="mt-6 pt-5 border-t border-slate-800 grid grid-cols-1 md:grid-cols-5 gap-3">
                {chiefPlan.departmentDirectives.map((dir, i) => (
                  <div key={dir.departmentId || i} className="text-xs">
                    <p className="font-semibold text-white mb-1">{dir.departmentName}</p>
                    <p className="text-gray-400 leading-relaxed">{dir.directive}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tier 2 & 3: Project Manager Assignment + 52 AI Agents Execution Grid */}
        <div className="bg-[#161625] border border-slate-800 rounded-2xl p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800">
            <div>
              <h3 className="font-montserrat font-bold text-xl text-white">
                Tầng 02 & 03 · Bảng Điều Phối & Thực Thi 52 AI Agents
              </h3>
              <p className="text-xs text-gray-400 mt-1 tabular-nums">
                {pmSummary
                  ? `${pmSummary} · `
                  : 'Toàn bộ 52 tác nhân AI cấp dưới chia theo 5 phòng ban · '}
                Đã giao việc: {assignedCount}/52 · Đang chạy: {runningCount} · Hoàn thành:{' '}
                <span className="text-[#00F5A0] font-semibold">{completedCount}/52</span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyFullReport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-gray-200 bg-[#0A0A1A] border border-slate-700 hover:border-[#00D9E0] transition-colors whitespace-nowrap shrink-0"
              >
                {copiedReport ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#00F5A0]" />
                    <span className="text-[#00F5A0]">Đã sao chép báo cáo</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Sao chép báo cáo 52 Agents</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Filter Bar: Department Tabs + Search */}
          <div className="mt-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 p-1 bg-[#0A0A1A] rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedDept('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  selectedDept === 'all'
                    ? 'bg-[#161625] text-[#00F5A0] border border-slate-700'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Tất cả ({SUBORDINATE_AGENTS.length})
              </button>
              {DEPARTMENT_LIST.map((dept) => {
                const count = SUBORDINATE_AGENTS.filter(
                  (a) => a.departmentId === dept.id
                ).length;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => setSelectedDept(dept.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      selectedDept === dept.id
                        ? 'bg-[#161625] text-[#00D9E0] border border-slate-700'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {dept.shortName} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative md:w-72">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm mã AG-01 hoặc tên tác nhân..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0A0A1A] border border-slate-800 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#00D9E0]"
              />
            </div>
          </div>

          {/* 52 AI Agents Roster & Execution Grid */}
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[620px] overflow-y-auto pr-1">
            {filteredAgents.map((agent) => {
              const t = taskMap[agent.id];
              const st = statusText(t?.status || 'idle');
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => setSelectedAgent(agent)}
                  className="text-left p-4 rounded-xl bg-[#0A0A1A] border border-slate-800/90 hover:border-[#00D9E0]/60 transition-colors flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                      <span className="font-mono tabular-nums text-gray-400">
                        {agent.code} · {agent.departmentName.replace('Phòng ', '')}
                      </span>
                      <span className={`font-medium inline-flex items-center gap-1 ${st.cls}`}>
                        {t?.status === 'running' && (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        )}
                        {t?.status === 'completed' && (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        {t?.status === 'assigned' && <Clock className="w-3 h-3" />}
                        <span>{st.label}</span>
                      </span>
                    </div>

                    <h4 className="font-montserrat font-bold text-sm text-white">
                      {agent.name}
                    </h4>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                      {t?.status === 'idle' ? agent.specialty : t?.assignedTask}
                    </p>
                  </div>

                  {t?.resultOutput ? (
                    <div className="pt-2.5 border-t border-slate-800/80 text-xs text-gray-200 line-clamp-3 leading-relaxed">
                      {t.resultOutput}
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-gray-500 tabular-nums">
                      <span>{t?.timeSlot || 'Chờ lịch'}</span>
                      <span>Nhấn để xem / thực thi chi tiết</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Agent Deliverable Inspection & Deep-Dive Execution Modal */}
      {selectedAgent && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setSelectedAgent(null)}
        >
          <div
            className="bg-[#161625] border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-800 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#00D9E0] tabular-nums">
                  {selectedAgent.code} · {selectedAgent.departmentName}
                </p>
                <h4 className="font-montserrat font-bold text-lg text-white mt-0.5">
                  {selectedAgent.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAgent(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-slate-800 transition-colors"
                aria-label="Đóng chi tiết tác nhân"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-4 bg-[#0A0A1A]">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase mb-1">
                  Nhiệm vụ được giao ({taskMap[selectedAgent.id]?.timeSlot})
                </p>
                <p className="text-sm text-white leading-relaxed">
                  {taskMap[selectedAgent.id]?.assignedTask || selectedAgent.specialty}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Đầu ra kỳ vọng: {taskMap[selectedAgent.id]?.expectedOutput}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="text-xs font-semibold text-[#00F5A0] uppercase">
                    Kết quả thực thi của {selectedAgent.code}
                  </p>
                  {(taskMap[selectedAgent.id]?.detailedOutput ||
                    taskMap[selectedAgent.id]?.resultOutput) && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyAgentOutput(
                          selectedAgent.id,
                          taskMap[selectedAgent.id]?.detailedOutput ||
                            taskMap[selectedAgent.id]?.resultOutput ||
                            ''
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-white"
                    >
                      {copiedAgentId === selectedAgent.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#00F5A0]" />
                          <span className="text-[#00F5A0]">Đã sao chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {taskMap[selectedAgent.id]?.detailedOutput ? (
                  <pre className="whitespace-pre-wrap text-sm text-gray-200 font-sans leading-relaxed bg-[#161625] p-4 rounded-xl border border-slate-800">
                    {taskMap[selectedAgent.id].detailedOutput}
                  </pre>
                ) : taskMap[selectedAgent.id]?.resultOutput ? (
                  <div className="text-sm text-gray-200 leading-relaxed bg-[#161625] p-4 rounded-xl border border-slate-800 whitespace-pre-wrap">
                    {taskMap[selectedAgent.id].resultOutput}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">
                    Tác nhân này chưa chạy xong hoặc bạn có thể bấm nút bên dưới để yêu cầu tác nhân thực thi chuyên sâu ngay lập tức.
                  </p>
                )}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={isDeepRunning || !goal.trim()}
                onClick={() => handleDeepDiveAgent(selectedAgent)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-[#0A0A1A] bg-gradient-to-r from-[#00F5A0] to-[#00D9E0] disabled:opacity-50 hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
              >
                {isDeepRunning ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang thực thi chuyên sâu...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Thực thi chuyên sâu bản đầy đủ</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setSelectedAgent(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-800 text-white hover:bg-slate-700 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AiWorkforceSection;
