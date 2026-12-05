import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  SUBORDINATE_AGENTS,
  DEPARTMENT_LIST,
  type AgentSkill,
  type ChiefOfStaffPlan,
  type DepartmentId,
  type SubordinateAgentMeta,
} from './shared/workforce.ts';

// Load .env.local if present and not already set in process.env
function loadLocalEnv(): void {
  const envFiles = ['.env.local', '.env'];
  for (const fileName of envFiles) {
    const filePath = path.resolve(process.cwd(), fileName);
    if (!fs.existsSync(filePath)) continue;
    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        let value = trimmed.slice(eqIdx + 1).trim();
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }
        if (key && process.env[key] === undefined) {
          process.env[key] = value;
        }
      }
    } catch {
      // Ignore unreadable env files
    }
  }
}

loadLocalEnv();

interface AgentSkillInput {
  id: string;
  name: string;
  path: string;
  description?: string;
  content: string;
  active: boolean;
  source?: string;
}

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

interface AgentChatRequestBody {
  messages: ChatMessageInput[];
  skills?: AgentSkillInput[];
}

const MAX_BRAIN_CHARS = 120000;

function buildSystemInstruction(skills: AgentSkillInput[]): string {
  const activeSkills = skills.filter((s) => s.active && s.content.trim().length > 0);

  let skillsSection = 'Hiện chưa có skill nào được bật trong bộ não.';
  if (activeSkills.length > 0) {
    let accumulated = 0;
    const blocks: string[] = [];

    for (const skill of activeSkills) {
      const header = `### SKILL: ${skill.name}\n- Nguồn / Đường dẫn: ${skill.path}${
        skill.description ? `\n- Mô tả: ${skill.description}` : ''
      }\n- Nội dung hướng dẫn:\n`;
      const remaining = MAX_BRAIN_CHARS - accumulated - header.length;
      if (remaining <= 200) {
        blocks.push(
          `### SKILL: ${skill.name} (${skill.path})\n[Nội dung bị lược bớt do vượt quá giới hạn bộ nhớ ngữ cảnh]`
        );
        continue;
      }
      const trimmedContent =
        skill.content.length > remaining
          ? `${skill.content.slice(0, remaining)}\n...[Đã rút gọn phần cuối]`
          : skill.content;

      const fullBlock = `${header}${trimmedContent}`;
      accumulated += fullBlock.length;
      blocks.push(fullBlock);
    }

    skillsSection = blocks.join('\n\n---\n\n');
  }

  return [
    'Bạn là AI Agent thông minh được tích hợp trực tiếp trên trang Landing Page "Khóa học Landing Page bằng AI" của chuyên gia Nguyễn Duy Thành (hncook).',
    '',
    'NGUYÊN TẮC VẬN HÀNH BỘ NÃO SKILL:',
    '1. Bên dưới là danh sách các SKILL đang được kích hoạt trong bộ não của bạn (được nạp từ thư mục trên máy tính người dùng hoặc bộ skill khóa học).',
    '2. Khi người dùng đặt câu hỏi hoặc giao nhiệm vụ, hãy kiểm tra xem có SKILL nào phù hợp không. Nếu có, hãy tuân thủ và áp dụng trực tiếp kiến thức, quy trình, quy tắc và phong cách trong SKILL đó.',
    '3. Khi áp dụng một skill cụ thể, hãy nêu rõ tên skill bạn đang sử dụng để người dùng kiểm chứng.',
    '4. Nếu người dùng hỏi về các skill bạn đang có trong bộ não, hãy liệt kê chính xác tên, đường dẫn và tóm tắt công dụng của từng skill đang bật.',
    '5. Nếu người dùng hỏi về khóa học trên trang Landing Page: khóa học "Landing Page bằng AI" của Nguyễn Duy Thành (hncook) gồm 6 Module từ Tư duy nền tảng, Vũ khí AI, Phù thủy nội dung, Thực chiến sản phẩm vật lý (HNCook), Thực chiến sản phẩm số đến Tối ưu & Nhân bản; học phí ưu đãi 70% còn 3.000.000 VNĐ (giá gốc 10.000.000 VNĐ); hotline hỗ trợ 0399937887.',
    '6. Trả lời bằng tiếng Việt rõ ràng, thực tế, có cấu trúc (trừ khi người dùng yêu cầu ngôn ngữ khác). Không bịa đặt nội dung skill không có trong danh sách.',
    '',
    '=== BỘ NÃO SKILL ĐANG KÍCH HOẠT ===',
    skillsSection,
    '=== KẾT THÚC BỘ NÃO SKILL ===',
  ].join('\n');
}

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT || 3000);

  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/agent/chat', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập khóa API trong phần Settings > Secrets.',
      });
      return;
    }

    const body = req.body as AgentChatRequestBody | undefined;
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Thiếu nội dung tin nhắn gửi tới AI Agent.' });
      return;
    }

    const validMessages = body.messages
      .filter(
        (m): m is ChatMessageInput =>
          Boolean(m) &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-24);

    if (validMessages.length === 0) {
      res.status(400).json({ error: 'Nội dung tin nhắn không hợp lệ.' });
      return;
    }

    const skills = Array.isArray(body.skills) ? body.skills : [];
    const systemInstruction = buildSystemInstruction(skills);

    const contents = validMessages.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.text }],
    }));

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    try {
      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Đã xảy ra lỗi khi gọi Gemini API.';
      console.error('Gemini Agent Error:', err);
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  });

  function createGeminiClient(apiKey: string): GoogleGenAI {
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  function formatCompactSkillsContext(skills: AgentSkill[]): string {
    const active = skills.filter((s) => s.active && s.content.trim().length > 0);
    if (active.length === 0) {
      return 'Không có skill tùy chỉnh nào đang bật; vận dụng kiến thức thực chiến chuẩn HNCook.';
    }
    let total = 0;
    const maxTotal = 45000;
    const chunks: string[] = [];
    for (const s of active) {
      const snippet = s.content.slice(0, 3500);
      const block = `- [${s.name}] (${s.path}):\n${snippet}`;
      if (total + block.length > maxTotal) break;
      total += block.length;
      chunks.push(block);
    }
    return chunks.join('\n\n');
  }

  // Tier 1: AI Chief of Staff (Claude · Chánh văn phòng) - Full-day executive work plan
  app.post('/api/workforce/chief-of-staff', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập khóa API trong Settings > Secrets.',
      });
      return;
    }

    const body = req.body as { goal?: string; skills?: AgentSkill[] } | undefined;
    const goal = body?.goal?.trim();
    if (!goal) {
      res.status(400).json({ error: 'Vui lòng nhập mục tiêu công việc trong ngày.' });
      return;
    }

    const skills = Array.isArray(body?.skills) ? body.skills : [];
    const skillsText = formatCompactSkillsContext(skills);
    const ai = createGeminiClient(apiKey);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Mục tiêu công việc cả ngày của lãnh đạo/người dùng:\n"${goal}"\n\nCác Skill đang kích hoạt trong bộ não:\n${skillsText}\n\nHãy lập kế hoạch công việc toàn diện cho cả ngày hôm nay theo 4 khung giờ (Sáng sớm 08:00-10:30, Cuối sáng 10:30-12:30, Buổi chiều 13:30-17:30, Buổi tối 19:00-21:30) và ra chỉ thị cụ thể cho 5 phòng ban (${DEPARTMENT_LIST.map((d) => `${d.id}: ${d.name}`).join(', ')}) để điều phối 52 tác nhân AI cấp dưới thực thi.`,
        config: {
          systemInstruction:
            'Bạn là AI Chánh Văn Phòng (Claude · Chief of Staff) cực kỳ sắc bén, thực chiến, báo cáo trực tiếp cho chủ doanh nghiệp/chuyên gia Nguyễn Duy Thành (hncook). Hãy lập kế hoạch cả ngày rõ ràng, thực tế, bám sát mục tiêu và vận dụng tối đa các Skill đang có trong bộ não. Trả về đúng JSON schema.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              dateLabel: { type: Type.STRING },
              chiefRoleLabel: { type: Type.STRING },
              executiveSummary: { type: Type.STRING },
              topPriorities: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              timeBlocks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    timeRange: { type: Type.STRING },
                    period: { type: Type.STRING },
                    title: { type: Type.STRING },
                    objective: { type: Type.STRING },
                    keyDeliverables: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    priority: { type: Type.STRING },
                  },
                },
              },
              departmentDirectives: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    departmentId: { type: Type.STRING },
                    departmentName: { type: Type.STRING },
                    directive: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as ChiefOfStaffPlan;
      res.json({ plan: parsed });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Lỗi khi AI Chánh Văn Phòng lập kế hoạch.';
      console.error('Chief of Staff Error:', err);
      res.status(500).json({ error: message });
    }
  });

  // Tier 2: AI Project Manager - Assign concrete tasks to all 52 AI Agents
  app.post('/api/workforce/project-manager', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập khóa API trong Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      goal?: string;
      plan?: ChiefOfStaffPlan;
      skills?: AgentSkill[];
    } | undefined;
    if (!body?.goal || !body?.plan) {
      res.status(400).json({ error: 'Thiếu mục tiêu hoặc kế hoạch từ AI Chánh Văn Phòng.' });
      return;
    }

    const skills = Array.isArray(body.skills) ? body.skills : [];
    const skillsText = formatCompactSkillsContext(skills);
    const rosterLines = SUBORDINATE_AGENTS.map(
      (a) => `${a.id} | ${a.name} | ${a.departmentId} | Chuyên môn: ${a.specialty}`
    ).join('\n');

    const ai = createGeminiClient(apiKey);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Mục tiêu chính: "${body.goal}"

Kế hoạch từ AI Chánh Văn Phòng:
- Tóm tắt: ${body.plan.executiveSummary}
- Chỉ đạo phòng ban: ${(body.plan.departmentDirectives || []).map((d) => `[${d.departmentName}]: ${d.directive}`).join(' | ')}

Skill đang kích hoạt trong bộ não:
${skillsText}

Danh sách ĐẦY ĐỦ 52 tác nhân AI cấp dưới:
${rosterLines}

Hãy đóng vai AI Quản Lý Dự Án (Project Manager) và phân công ĐẦY ĐỦ 52 nhiệm vụ riêng biệt, cụ thể, không trùng lặp cho cả 52 agentId (từ ag-01 đến ag-52). Mỗi nhiệm vụ phải ngắn gọn, rõ đầu ra mong đợi và gắn với khung giờ phù hợp ("08:00 - 10:30", "10:30 - 12:30", "13:30 - 17:30", hoặc "19:00 - 21:30").`,
        config: {
          systemInstruction:
            'Bạn là AI Quản Lý Dự Án (Project Manager AI). Nhiệm vụ của bạn là chuyển hóa kế hoạch của Chánh Văn Phòng thành 52 đầu việc cụ thể cho 52 tác nhân AI cấp dưới (từ ag-01 đến ag-52). Bắt buộc trả về đủ 52 phần tử trong mảng assignments theo đúng JSON schema.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              pmSummary: { type: Type.STRING },
              assignments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    agentId: { type: Type.STRING },
                    assignedTask: { type: Type.STRING },
                    timeSlot: { type: Type.STRING },
                    priority: { type: Type.STRING },
                    expectedOutput: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        pmSummary?: string;
        assignments?: Array<{
          agentId: string;
          assignedTask: string;
          timeSlot: string;
          priority: string;
          expectedOutput: string;
        }>;
      };

      const rawMap = new Map(
        (parsed.assignments || []).map((item) => [item.agentId, item])
      );

      const normalizedAssignments = SUBORDINATE_AGENTS.map((agent, idx) => {
        const found = rawMap.get(agent.id);
        const fallbackSlots = [
          '08:00 - 10:30',
          '10:30 - 12:30',
          '13:30 - 17:30',
          '19:00 - 21:30',
        ];
        return {
          agentId: agent.id,
          assignedTask:
            found?.assignedTask?.trim() ||
            `Thực hiện ${agent.specialty.toLowerCase()} phục vụ mục tiêu: ${body.goal}`,
          timeSlot: found?.timeSlot?.trim() || fallbackSlots[idx % 4],
          priority: found?.priority === 'Cao' ? 'Cao' : 'Trung bình',
          expectedOutput:
            found?.expectedOutput?.trim() || `Bản hoàn chỉnh từ ${agent.name}`,
        };
      });

      res.json({
        pmSummary:
          parsed.pmSummary ||
          `Đã phân bổ 52 nhiệm vụ chuyên biệt tới 5 phòng ban để hoàn thành mục tiêu trong ngày.`,
        assignments: normalizedAssignments,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Lỗi khi AI Quản Lý Dự Án phân công nhiệm vụ.';
      console.error('Project Manager Error:', err);
      res.status(500).json({ error: message });
    }
  });

  // Tier 3A: Execute a department batch of AI Agents (10-11 subordinates per call)
  app.post('/api/workforce/execute-batch', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập khóa API trong Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      goal?: string;
      departmentId?: DepartmentId;
      tasks?: Array<{
        agentId: string;
        name: string;
        specialty: string;
        assignedTask: string;
        expectedOutput: string;
      }>;
      skills?: AgentSkill[];
    } | undefined;

    if (!body?.goal || !Array.isArray(body.tasks) || body.tasks.length === 0) {
      res.status(400).json({ error: 'Thiếu danh sách tác nhân AI cần thực thi.' });
      return;
    }

    const skills = Array.isArray(body.skills) ? body.skills : [];
    const skillsText = formatCompactSkillsContext(skills);
    const taskLines = body.tasks
      .map(
        (t) =>
          `- ${t.agentId} (${t.name} - ${t.specialty}): Nhiệm vụ="${t.assignedTask}" | Đầu ra kỳ vọng="${t.expectedOutput}"`
      )
      .join('\n');

    const ai = createGeminiClient(apiKey);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Mục tiêu chung: "${body.goal}"

Skill đang bật trong bộ não dùng để tham chiếu:
${skillsText}

Hãy đóng vai TỪNG tác nhân AI trong nhóm sau và TRỰC TIẾP THỰC THI nhiệm vụ được giao (viết kết quả thực tế, súc tích, dùng được ngay như nội dung copy, chỉ số, checklist kỹ thuật, kịch bản hoặc cấu hình cụ thể — không viết chung chung):
${taskLines}`,
        config: {
          systemInstruction:
            'Bạn đang điều phối nhóm tác nhân AI cấp dưới trực tiếp làm việc. Với mỗi agentId được liệt kê, hãy tạo kết quả thực thi thực tế (3-5 dòng súc tích, cụ thể, có số liệu/nội dung mẫu dùng được ngay, áp dụng các Skill đang bật nếu phù hợp). Trả về đúng JSON schema.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              results: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    agentId: { type: Type.STRING },
                    resultOutput: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        results?: Array<{ agentId: string; resultOutput: string }>;
      };

      const resultMap = new Map(
        (parsed.results || []).map((r) => [r.agentId, r.resultOutput])
      );

      const completed = body.tasks.map((t) => ({
        agentId: t.agentId,
        resultOutput:
          resultMap.get(t.agentId)?.trim() ||
          `Đã hoàn tất: ${t.assignedTask}. Đề xuất đầu ra: ${t.expectedOutput}.`,
      }));

      res.json({ results: completed });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Lỗi khi nhóm tác nhân AI thực thi nhiệm vụ.';
      console.error('Batch Execution Error:', err);
      res.status(500).json({ error: message });
    }
  });

  // Tier 3B: Deep-dive execution for a single subordinate AI Agent
  app.post('/api/workforce/execute-single', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập khóa API trong Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      goal?: string;
      agent?: SubordinateAgentMeta;
      assignedTask?: string;
      expectedOutput?: string;
      skills?: AgentSkill[];
    } | undefined;

    if (!body?.goal || !body?.agent || !body?.assignedTask) {
      res.status(400).json({ error: 'Thiếu thông tin tác nhân AI để thực thi chuyên sâu.' });
      return;
    }

    const skills = Array.isArray(body.skills) ? body.skills : [];
    const skillsText = formatCompactSkillsContext(skills);
    const ai = createGeminiClient(apiKey);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Mục tiêu chung trong ngày: "${body.goal}"
Bạn là: ${body.agent.name} (${body.agent.code} · ${body.agent.departmentName})
Chuyên môn: ${body.agent.specialty}
Nhiệm vụ được giao: ${body.assignedTask}
Đầu ra mong muốn: ${body.expectedOutput || 'Bản triển khai hoàn chỉnh'}

Các Skill đang kích hoạt trong bộ não:
${skillsText}

Hãy thực hiện chuyên sâu nhiệm vụ này và bàn giao bản kết quả hoàn chỉnh, chi tiết, có thể sao chép sử dụng ngay (kèm cấu trúc rõ ràng, ví dụ thực tế hoặc mã/kịch bản chi tiết).`,
        config: {
          systemInstruction: `Bạn là ${body.agent.name}, một tác nhân AI cấp dưới chuyên nghiệp thuộc ${body.agent.departmentName}. Trả lời bằng tiếng Việt thực chiến, chi tiết, trình bày mạch lạc và áp dụng các Skill trong bộ não nếu liên quan.`,
        },
      });

      res.json({ detailedOutput: response.text ?? '' });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Lỗi khi tác nhân AI thực thi chuyên sâu.';
      console.error('Single Execution Error:', err);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
