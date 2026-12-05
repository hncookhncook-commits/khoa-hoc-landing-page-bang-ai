import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  FolderOpen,
  FilePlus2,
  Brain,
  Send,
  Trash2,
  Eye,
  X,
  Plus,
  RotateCcw,
  Check,
  Search,
  Copy,
  Square,
  FolderSync,
  AlertCircle,
} from 'lucide-react';
import type { AgentSkill } from '../shared/workforce';

export type { AgentSkill };

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isStreaming?: boolean;
}

interface DirectoryHandleLike {
  name: string;
  kind: 'directory' | 'file';
  values?: () => AsyncIterable<DirectoryHandleLike>;
  getFile?: () => Promise<File>;
}

export const STORAGE_KEY = 'hncook_agent_brain_skills_v1';
const ALLOWED_EXTENSIONS = new Set([
  'md',
  'markdown',
  'txt',
  'json',
  'yaml',
  'yml',
  'csv',
  'prompt',
  'xml',
]);
const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '.cache',
  '__pycache__',
  '.venv',
  'venv',
]);
const MAX_FILE_SIZE_BYTES = 180 * 1024;

export const DEFAULT_COURSE_SKILLS: AgentSkill[] = [
  {
    id: 'builtin-course-advisor',
    name: 'Tư vấn Khóa học Landing Page AI',
    path: 'khoa-hoc/tu-van-lo-trinh.md',
    description: 'Thông tin chính thức 6 Module, học phí ưu đãi 70% và đối tượng phù hợp.',
    content: `# Skill: Tư vấn Khóa học Landing Page bằng AI (Nguyễn Duy Thành - hncook)
- Học phí gốc: 10.000.000 VNĐ -> Ưu đãi 70% chỉ còn 3.000.000 VNĐ (giới hạn 50 suất đăng ký sớm).
- Giảng viên: Nguyễn Duy Thành (hncook) - người trực tiếp vận hành hệ thống kinh doanh online HNCook.
- Đối tượng: Người không biết code hoặc thiết kế, chủ shop/doanh nghiệp muốn tiết kiệm 90% thời gian & chi phí thuê ngoài, hoặc người muốn làm Freelancer thiết kế Landing Page.
- Lộ trình 6 Module:
  1. Module 1: Tư duy nền tảng & tâm lý khách hàng.
  2. Module 2: Vũ khí AI tạo hình ảnh, video và bố cục nhanh chóng.
  3. Module 3: Phù thủy nội dung (viết tiêu đề, kịch bản, CTA sát thương cao).
  4. Module 4: Thực chiến sản phẩm vật lý (Case study gia dụng HNCook).
  5. Module 5: Thực chiến sản phẩm số (khóa học/dịch vụ, phễu thu email).
  6. Module 6: Tối ưu chỉ số quảng cáo, A/B testing & phát triển nghề Freelancer.
- Hỗ trợ & đăng ký: Hotline 0399937887.`,
    active: true,
    source: 'builtin',
    updatedAt: 1700000000000,
  },
  {
    id: 'builtin-copywriting-cta',
    name: 'Viết Headline & CTA Chuyển đổi cao',
    path: 'khoa-hoc/headline-va-cta.md',
    description: 'Khung viết tiêu đề đánh trúng insight và lời kêu gọi hành động thúc đẩy chốt đơn.',
    content: `# Skill: Công thức Viết Headline & CTA cho Landing Page
Khi người dùng nhờ viết tiêu đề hoặc CTA cho sản phẩm/dịch vụ:
1. Headline chính (Hero): Kết hợp [Kết quả đột phá] + [Thời gian/Chi phí tối ưu] + [Xóa bỏ rào cản lớn nhất].
2. Sub-headline: Nêu rõ cơ chế thực hiện và bằng chứng thực tế.
3. 3 gạch đầu dòng lợi ích: Tập trung vào vấn đề khách hàng tránh được (không cần kỹ thuật phức tạp, tiết kiệm chi phí, áp dụng ngay).
4. CTA (Call To Action): Động từ mạnh + Lợi ích nhận ngay (ví dụ: "Đăng ký nhận ưu đãi 70%", "Giữ suất học ngay hôm nay").
Luôn đề xuất 3 phương án từ an toàn đến đột phá để người dùng chọn.`,
    active: true,
    source: 'builtin',
    updatedAt: 1700000000000,
  },
  {
    id: 'builtin-funnel-structure',
    name: 'Cấu trúc Landing Page 6 Phần Chuẩn HNCook',
    path: 'khoa-hoc/cau-truc-6-phan.md',
    description: 'Dàn ý chuẩn cho trang bán hàng sản phẩm vật lý và sản phẩm số.',
    content: `# Skill: Cấu trúc Landing Page 6 Phần Tỷ Lệ Chuyển Đổi Cao
Khi người dùng yêu cầu lên khung / wireframe nội dung Landing Page cho sản phẩm bất kỳ, trình bày đầy đủ 6 phần:
1. Hero Section: Lời hứa giá trị lớn nhất + Ảnh/Video sản phẩm + Nút CTA đầu tiên.
2. Nỗi đau khách hàng (Problem): Chỉ ra 3 vấn đề gây mất tiền, mất thời gian, bế tắc.
3. Giải pháp & Uy tín chuyên gia/thương hiệu: Chứng minh làm thật, bán thật.
4. Lợi ích & Quy trình / Lộ trình chi tiết: Làm rõ khách nhận được gì từng bước.
5. Ưu đãi giới hạn & Neo giá (Offer): Giá gốc vs Giá ưu đãi, quà tặng kèm, bộ đếm thời gian.
6. CTA chốt hạ & Thông tin liên hệ rõ ràng để xóa bỏ nghi ngờ cuối cùng.`,
    active: true,
    source: 'builtin',
    updatedAt: 1700000000000,
  },
  {
    id: 'builtin-villa-laduong',
    name: 'Biệt Thự La Dương 198m² · 21,5 Tỷ (#duythanhbds)',
    path: 'bat-dong-san/biet-thu-la-duong-198m2.md',
    description: 'Thông số chi tiết biệt thự dân xây 4 tầng La Dương, Dương Nội, Hà Đông giảm 6 tỷ còn 21,5 tỷ.',
    content: `# Skill: Biệt Thự La Dương 198m² - Dương Nội, Hà Đông (#duythanhbds)
- Giá bán hiện tại: 21,5 Tỷ (đã giảm sâu 6 Tỷ, chủ cần bán nhanh, ưu tiên khách thiện chí).
- Diện tích & kích thước: 198m², mặt tiền rộng 13m, biệt thự dân xây 4 tầng kiên cố.
- Vị trí: La Dương, Dương Nội, Hà Đông; 15m ra hồ điều hòa, ô tô đỗ/di chuyển thuận tiện, hàng xóm KĐT Geleximco.
- Nội thất & không gian: Nhà đẹp, sân vườn riêng xanh mát, tặng toàn bộ nội thất gỗ cao cấp.
- Công năng chi tiết:
  - Tầng 1: Phòng khách rộng, bếp, sân vườn riêng, WC.
  - Tầng 2–3: Mỗi tầng 3 phòng ngủ (tổng 6 phòng ngủ).
  - Tầng 4: Phòng thờ, sân phơi.
- Pháp lý: Sổ đỏ chính chủ.
- Liên hệ xem nhà trực tiếp: 0399937887 (Zalo Duy Thành BĐS).`,
    active: true,
    source: 'builtin',
    updatedAt: 1700000000000,
  },
];

function parseSkillFile(
  rawContent: string,
  relativePath: string,
  folderName?: string
): Omit<AgentSkill, 'id' | 'active' | 'updatedAt'> {
  const normalizedPath = relativePath.replace(/\\/g, '/');
  const segments = normalizedPath.split('/').filter(Boolean);
  const fileName = segments[segments.length - 1] || 'skill.md';
  const parentDir = segments.length >= 2 ? segments[segments.length - 2] : '';

  let parsedName = '';
  let parsedDescription = '';
  let bodyContent = rawContent.trim();

  // Extract YAML frontmatter if present (e.g. SKILL.md format)
  const fmMatch = rawContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (fmMatch) {
    const frontmatter = fmMatch[1];
    bodyContent = fmMatch[2].trim() || rawContent.trim();

    const nameMatch = frontmatter.match(/^name:\s*["']?(.+?)["']?\s*$/m);
    if (nameMatch) {
      parsedName = nameMatch[1].trim();
    }

    const descSingleMatch = frontmatter.match(/^description:\s*(?![>|])(.+)$/m);
    if (descSingleMatch) {
      parsedDescription = descSingleMatch[1].replace(/^["']|["']$/g, '').trim();
    } else {
      const descBlockMatch = frontmatter.match(/^description:\s*[>|]-?\r?\n((?:[ \t]+.+\r?\n?)+)/m);
      if (descBlockMatch) {
        parsedDescription = descBlockMatch[1]
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean)
          .join(' ');
      }
    }
  }

  if (!parsedName) {
    const baseName = fileName.replace(/\.[^/.]+$/, '');
    if (
      (baseName.toLowerCase() === 'skill' || baseName.toLowerCase() === 'readme') &&
      parentDir
    ) {
      parsedName = parentDir.replace(/[-_]/g, ' ');
    } else {
      parsedName = baseName.replace(/[-_]/g, ' ');
    }
  }

  if (!parsedDescription) {
    const firstMeaningfulLine = bodyContent
      .split(/\r?\n/)
      .map((l) => l.replace(/^#+\s*/, '').trim())
      .find((l) => l.length > 0);
    parsedDescription = firstMeaningfulLine
      ? firstMeaningfulLine.slice(0, 140)
      : `Tệp skill ${fileName}`;
  }

  return {
    name: parsedName,
    path: normalizedPath,
    description: parsedDescription,
    content: rawContent.trim(),
    source: 'computer',
    folderName,
  };
}

function isReadableSkillFile(fileName: string): boolean {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  return ALLOWED_EXTENSIONS.has(ext);
}

function formatCharCount(count: number): string {
  return count.toLocaleString('vi-VN');
}

// Safe React renderer for assistant markdown responses without raw HTML injection
const FormattedMessage: React.FC<{ text: string }> = ({ text }) => {
  const blocks = text.split(/(```[\s\S]*?```)/g);

  const renderInline = (line: string, keyPrefix: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return (
          <code
            key={`${keyPrefix}-c-${idx}`}
            className="px-1.5 py-0.5 rounded bg-slate-900/90 text-[#00D9E0] text-[0.9em] font-mono"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed text-gray-200 break-words">
      {blocks.map((block, blockIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\r?\n/, '');
          return (
            <pre
              key={`code-${blockIdx}`}
              className="p-3.5 rounded-lg bg-[#090915] border border-slate-800 overflow-x-auto text-xs font-mono text-gray-200 leading-relaxed"
            >
              <code>{inner}</code>
            </pre>
          );
        }

        const lines = block.split(/\r?\n/);
        return (
          <div key={`txt-${blockIdx}`} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={`sp-${lineIdx}`} className="h-1" />;

              const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
              if (headingMatch) {
                return (
                  <p
                    key={`h-${lineIdx}`}
                    className="font-montserrat font-bold text-white text-base pt-1"
                  >
                    {renderInline(headingMatch[2], `${blockIdx}-${lineIdx}`)}
                  </p>
                );
              }

              const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
              if (bulletMatch) {
                return (
                  <div key={`ul-${lineIdx}`} className="flex items-start gap-2 pl-1">
                    <span className="text-[#00D9E0] mt-0.5 select-none">•</span>
                    <span>{renderInline(bulletMatch[1], `${blockIdx}-${lineIdx}`)}</span>
                  </div>
                );
              }

              const orderedMatch = trimmed.match(/^(\d+\.)\s+(.+)$/);
              if (orderedMatch) {
                return (
                  <div key={`ol-${lineIdx}`} className="flex items-start gap-2 pl-1">
                    <span className="text-[#00D9E0] font-mono tabular-nums text-xs mt-1 select-none">
                      {orderedMatch[1]}
                    </span>
                    <span>{renderInline(orderedMatch[2], `${blockIdx}-${lineIdx}`)}</span>
                  </div>
                );
              }

              return (
                <p key={`p-${lineIdx}`}>
                  {renderInline(trimmed, `${blockIdx}-${lineIdx}`)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

interface AiAgentSectionProps {
  skills?: AgentSkill[];
  onSkillsChange?: React.Dispatch<React.SetStateAction<AgentSkill[]>>;
}

const AiAgentSection: React.FC<AiAgentSectionProps> = ({
  skills: externalSkills,
  onSkillsChange,
}) => {
  const [internalSkills, setInternalSkills] = useState<AgentSkill[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AgentSkill[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_COURSE_SKILLS;
  });

  const skills = externalSkills ?? internalSkills;
  const setSkills = onSkillsChange ?? setInternalSkills;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      text: 'Xin chào! Tôi là AI Agent tích hợp trực tiếp trên trang khóa học. Bạn có thể chọn một thư mục chứa các tệp Skill từ máy tính để nạp vào bộ não của tôi, sau đó đặt câu hỏi hoặc giao việc để tôi xử lý theo đúng những Skill đó.',
    },
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewSkill, setPreviewSkill] = useState<AgentSkill | null>(null);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [customContent, setCustomContent] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [savedDirHandle, setSavedDirHandle] = useState<DirectoryHandleLike | null>(null);

  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const filesInputRef = useRef<HTMLInputElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
    } catch {
      // Ignore quota exceeded errors gracefully
    }
  }, [skills]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  const mergeImportedSkills = useCallback(
    (incoming: Omit<AgentSkill, 'id' | 'active' | 'updatedAt'>[], label: string) => {
      if (incoming.length === 0) {
        setImportNotice(
          'Không tìm thấy tệp skill văn bản (.md, .txt, .json, .yaml) hợp lệ trong thư mục đã chọn.'
        );
        return;
      }

      const now = Date.now();
      setSkills((prev) => {
        const next = [...prev];
        let addedCount = 0;
        let updatedCount = 0;

        for (const item of incoming) {
          const existingIdx = next.findIndex(
            (s) => s.path.toLowerCase() === item.path.toLowerCase()
          );
          if (existingIdx !== -1) {
            next[existingIdx] = {
              ...next[existingIdx],
              ...item,
              updatedAt: now,
            };
            updatedCount += 1;
          } else {
            next.unshift({
              ...item,
              id: `skill-${now}-${Math.random().toString(36).slice(2, 8)}`,
              active: true,
              updatedAt: now,
            });
            addedCount += 1;
          }
        }

        setImportNotice(
          `Đã nạp từ ${label}: ${addedCount} skill mới, cập nhật ${updatedCount} skill.`
        );
        return next;
      });
    },
    []
  );

  const readDirectoryHandle = useCallback(
    async (dirHandle: DirectoryHandleLike) => {
      const collected: Omit<AgentSkill, 'id' | 'active' | 'updatedAt'>[] = [];
      const rootFolder = dirHandle.name;

      async function walk(handle: DirectoryHandleLike, prefix: string): Promise<void> {
        if (!handle.values) return;
        for await (const entry of handle.values()) {
          if (entry.kind === 'directory') {
            if (IGNORED_DIRS.has(entry.name)) continue;
            await walk(entry, `${prefix}${entry.name}/`);
          } else if (entry.kind === 'file' && entry.getFile) {
            if (!isReadableSkillFile(entry.name)) continue;
            const file = await entry.getFile();
            if (file.size > MAX_FILE_SIZE_BYTES || file.size === 0) continue;
            const text = await file.text();
            if (!text.trim()) continue;
            collected.push(parseSkillFile(text, `${prefix}${entry.name}`, rootFolder));
          }
        }
      }

      await walk(dirHandle, `${rootFolder}/`);
      mergeImportedSkills(collected, `thư mục "${rootFolder}"`);
    },
    [mergeImportedSkills]
  );

  const handlePickFolder = async () => {
    setImportNotice(null);
    const win = window as unknown as {
      showDirectoryPicker?: (opts?: { mode?: 'read' }) => Promise<DirectoryHandleLike>;
    };

    if (typeof win.showDirectoryPicker === 'function') {
      try {
        const dirHandle = await win.showDirectoryPicker({ mode: 'read' });
        setSavedDirHandle(dirHandle);
        await readDirectoryHandle(dirHandle);
        return;
      } catch (err: unknown) {
        // If user cancelled picker, do nothing
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // In cross-origin iframe environments, fall back to webkitdirectory input
      }
    }

    folderInputRef.current?.click();
  };

  const handleResyncFolder = async () => {
    if (!savedDirHandle) return;
    try {
      await readDirectoryHandle(savedDirHandle);
    } catch {
      setImportNotice('Không thể đồng bộ lại thư mục. Vui lòng chọn lại thư mục từ máy tính.');
    }
  };

  const handleFolderInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const collected: Omit<AgentSkill, 'id' | 'active' | 'updatedAt'>[] = [];
    let rootFolderName = 'thư mục máy tính';

    const files: File[] = Array.from(fileList);
    for (const file of files) {
      const relPath =
        (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
      const parts = relPath.split('/');
      if (parts.length > 1 && parts[0]) {
        rootFolderName = parts[0];
      }
      if (parts.some((p) => IGNORED_DIRS.has(p))) continue;
      if (!isReadableSkillFile(file.name)) continue;
      if (file.size > MAX_FILE_SIZE_BYTES || file.size === 0) continue;

      const text = await file.text();
      if (!text.trim()) continue;
      collected.push(parseSkillFile(text, relPath, rootFolderName));
    }

    mergeImportedSkills(collected, `thư mục "${rootFolderName}"`);
    e.target.value = '';
  };

  const handleFilesInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const collected: Omit<AgentSkill, 'id' | 'active' | 'updatedAt'>[] = [];
    const files: File[] = Array.from(fileList);
    for (const file of files) {
      if (!isReadableSkillFile(file.name)) continue;
      if (file.size > MAX_FILE_SIZE_BYTES || file.size === 0) continue;
      const text = await file.text();
      if (!text.trim()) continue;
      collected.push(parseSkillFile(text, `local/${file.name}`, 'Tệp tải lên'));
    }

    mergeImportedSkills(collected, `${collected.length} tệp từ máy tính`);
    e.target.value = '';
  };

  // Drag-and-drop support for folders & files
  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    setImportNotice(null);

    const items = e.dataTransfer.items;
    if (!items || items.length === 0) return;

    const collected: Omit<AgentSkill, 'id' | 'active' | 'updatedAt'>[] = [];

    const traverseEntry = async (entry: FileSystemEntry, prefix: string): Promise<void> => {
      if (entry.isDirectory) {
        if (IGNORED_DIRS.has(entry.name)) return;
        const dirReader = (entry as FileSystemDirectoryEntry).createReader();
        const readAllEntries = (): Promise<FileSystemEntry[]> =>
          new Promise((resolve) => {
            const all: FileSystemEntry[] = [];
            const readBatch = () => {
              dirReader.readEntries(
                (batch) => {
                  if (batch.length === 0) {
                    resolve(all);
                  } else {
                    all.push(...batch);
                    readBatch();
                  }
                },
                () => resolve(all)
              );
            };
            readBatch();
          });

        const children = await readAllEntries();
        for (const child of children) {
          await traverseEntry(child, `${prefix}${entry.name}/`);
        }
      } else if (entry.isFile) {
        if (!isReadableSkillFile(entry.name)) return;
        const file = await new Promise<File>((resolve, reject) => {
          (entry as FileSystemFileEntry).file(resolve, reject);
        });
        if (file.size > MAX_FILE_SIZE_BYTES || file.size === 0) return;
        const text = await file.text();
        if (!text.trim()) return;
        const relPath = `${prefix}${entry.name}`;
        const folder = relPath.split('/')[0] || 'Kéo thả';
        collected.push(parseSkillFile(text, relPath, folder));
      }
    };

    const entries: FileSystemEntry[] = [];
    for (let i = 0; i < items.length; i += 1) {
      const entry = items[i].webkitGetAsEntry?.();
      if (entry) entries.push(entry);
    }

    if (entries.length > 0) {
      for (const entry of entries) {
        await traverseEntry(entry, '');
      }
      mergeImportedSkills(collected, 'thư mục kéo thả');
      return;
    }

    const files: File[] = Array.from(e.dataTransfer.files);
    for (const file of files) {
      if (!isReadableSkillFile(file.name)) continue;
      if (file.size > MAX_FILE_SIZE_BYTES || file.size === 0) continue;
      const text = await file.text();
      if (!text.trim()) continue;
      collected.push(parseSkillFile(text, `local/${file.name}`, 'Kéo thả'));
    }
    mergeImportedSkills(collected, 'tệp kéo thả');
  };

  const toggleSkill = (id: string) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
  };

  const removeSkill = (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
    if (previewSkill?.id === id) {
      setPreviewSkill(null);
    }
  };

  const handleClearComputerSkills = () => {
    setSkills((prev) => prev.filter((s) => s.source === 'builtin'));
    setSavedDirHandle(null);
    setImportNotice('Đã xóa các skill nạp từ máy tính, giữ lại bộ skill khóa học.');
  };

  const handleResetAllDefaults = () => {
    setSkills(DEFAULT_COURSE_SKILLS);
    setSavedDirHandle(null);
    setImportNotice('Đã khôi phục 3 skill mặc định của khóa học.');
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !customContent.trim()) return;

    const slug = customName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u00C0-\u024F]+/gi, '-')
      .replace(/^-|-$/g, '');

    const newSkill: AgentSkill = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      path: `custom/${slug || 'skill'}.md`,
      description:
        customDescription.trim() || customContent.trim().split('\n')[0].slice(0, 120),
      content: customContent.trim(),
      active: true,
      source: 'custom',
      updatedAt: Date.now(),
    };

    setSkills((prev) => [newSkill, ...prev]);
    setCustomName('');
    setCustomDescription('');
    setCustomContent('');
    setShowCustomForm(false);
    setImportNotice(`Đã thêm skill "${newSkill.name}" vào bộ não AI Agent.`);
  };

  const sendMessage = async (overrideText?: string) => {
    const trimmed = (overrideText ?? inputValue).trim();
    if (!trimmed || isSending) return;

    setChatError(null);
    if (!overrideText) setInputValue('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const assistantMsgId = `a-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      text: '',
      isStreaming: true,
    };

    const historyForApi = [...messages, userMsg]
      .filter((m) => m.id !== 'welcome-msg' && m.text.trim().length > 0)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    setIsSending(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyForApi,
          skills,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let errorMessage = `Lỗi máy chủ (${response.status})`;
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson.error) errorMessage = errJson.error;
        } catch {
          // Use fallback status text
        }
        throw new Error(errorMessage);
      }

      if (!response.body) {
        throw new Error('Máy chủ không trả về luồng dữ liệu phản hồi.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const evt of events) {
          const lines = evt.split('\n');
          for (const line of lines) {
            if (!line.startsWith('data:')) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;

            const payload = JSON.parse(jsonStr) as {
              text?: string;
              done?: boolean;
              error?: string;
            };

            if (payload.error) {
              throw new Error(payload.error);
            }

            if (payload.text) {
              fullText += payload.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: fullText } : m
                )
              );
            }
          }
        }
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                text:
                  fullText ||
                  'Tôi chưa nhận được nội dung phản hồi. Bạn hãy thử gửi lại câu hỏi nhé.',
                isStreaming: false,
              }
            : m
        )
      );
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  text: m.text || 'Đã dừng phản hồi theo yêu cầu.',
                  isStreaming: false,
                }
              : m
          )
        );
      } else {
        const errMessage =
          err instanceof Error ? err.message : 'Không thể kết nối tới AI Agent.';
        setChatError(errMessage);
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
      }
    } finally {
      setIsSending(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopStreaming = () => {
    abortControllerRef.current?.abort();
  };

  const handleResetChat = () => {
    abortControllerRef.current?.abort();
    setChatError(null);
    setMessages([
      {
        id: 'welcome-msg',
        role: 'assistant',
        text: 'Cuộc trò chuyện đã được làm mới. Toàn bộ các Skill đang bật trong bộ não vẫn sẵn sàng phục vụ bạn.',
      },
    ]);
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const filteredSkills = skills.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.path.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q)
    );
  });

  const activeSkills = skills.filter((s) => s.active);
  const activeBrainChars = activeSkills.reduce((acc, s) => acc + s.content.length, 0);
  const computerSkillCount = skills.filter((s) => s.source === 'computer').length;

  const quickPrompts = [
    'Liệt kê các skill đang bật trong bộ não của bạn',
    'Áp dụng skill hiện có để viết dàn ý Landing Page bán hàng',
    'Tư vấn lộ trình khóa học Landing Page AI và ưu đãi 70%',
  ];

  return (
    <section id="ai-agent" className="py-24 bg-[#0A0A1A] border-t border-slate-800/80">
      <div className="container mx-auto px-6 max-w-6xl">
        {/* Section Heading */}
        <div className="max-w-3xl mx-auto text-center mb-14">
          <p className="text-sm font-medium text-[#00D9E0] tracking-wide mb-3">
            Trợ lý AI Agent Tích Hợp Bộ Não Skill
          </p>
          <h2 className="text-3xl md:text-5xl font-extrabold uppercase font-montserrat text-white mb-5 [text-wrap:balance]">
            Nạp Skill Từ <span className="text-gradient-primary">Thư Mục Máy Tính</span> Vào AI Agent
          </h2>
          <p className="text-base md:text-lg text-gray-300 leading-relaxed">
            Chọn trực tiếp thư mục chứa các tệp Skill (Markdown, Text, JSON, YAML) trên máy tính của bạn để đưa vào bộ não AI Agent và thực chiến ngay trên trang.
          </p>
        </div>

        {/* Hidden file inputs for folder & single/multi file selection */}
        <input
          ref={folderInputRef}
          type="file"
          multiple
          webkitdirectory=""
          directory=""
          onChange={handleFolderInputChange}
          className="hidden"
          aria-hidden="true"
        />
        <input
          ref={filesInputRef}
          type="file"
          multiple
          accept=".md,.markdown,.txt,.json,.yaml,.yml,.csv,.prompt,.xml"
          onChange={handleFilesInputChange}
          className="hidden"
          aria-hidden="true"
        />

        {/* Workspace Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Panel: Computer Folder Skill Brain (5 columns) */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`lg:col-span-5 bg-[#161625] rounded-2xl border transition-colors duration-200 flex flex-col p-5 md:p-6 ${
              isDragging ? 'border-[#00F5A0]' : 'border-slate-800'
            }`}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800/90">
              <div>
                <div className="flex items-center gap-2 text-white font-montserrat font-bold text-lg">
                  <Brain className="w-5 h-5 text-[#00D9E0] shrink-0" />
                  <h3>Bộ não Skill</h3>
                </div>
                <p className="text-xs text-gray-400 mt-1 tabular-nums">
                  {activeSkills.length}/{skills.length} đang bật ·{' '}
                  {formatCharCount(activeBrainChars)} ký tự · {computerSkillCount} từ máy tính
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCustomForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-200 bg-slate-800/80 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tạo Skill</span>
              </button>
            </div>

            {/* Folder & File Import Actions */}
            <div className="mt-4 space-y-2.5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handlePickFolder}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold text-[#0A0A1A] bg-gradient-to-r from-[#00F5A0] to-[#00D9E0] hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
                >
                  <FolderOpen className="w-4 h-4 shrink-0" />
                  <span>Chọn thư mục Skill</span>
                </button>

                <button
                  type="button"
                  onClick={() => filesInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-sm font-medium text-gray-200 bg-[#0A0A1A] border border-slate-700 hover:border-slate-500 transition-colors whitespace-nowrap shrink-0"
                >
                  <FilePlus2 className="w-4 h-4 shrink-0 text-[#00D9E0]" />
                  <span>Thêm tệp</span>
                </button>

                {savedDirHandle && (
                  <button
                    type="button"
                    onClick={handleResyncFolder}
                    title="Quét lại thay đổi từ thư mục đã chọn"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-200 bg-[#0A0A1A] border border-slate-700 hover:border-[#00D9E0] transition-colors whitespace-nowrap shrink-0"
                  >
                    <FolderSync className="w-4 h-4 text-[#00D9E0]" />
                    <span>Đồng bộ</span>
                  </button>
                )}
              </div>

              <p className="text-xs text-gray-400">
                Hỗ trợ kéo thả cả thư mục chứa <code className="text-gray-300">SKILL.md</code>,{' '}
                <code className="text-gray-300">.md</code>, <code className="text-gray-300">.txt</code>,{' '}
                <code className="text-gray-300">.json</code> từ máy tính vào đây.
              </p>

              {importNotice && (
                <div className="text-xs text-[#00F5A0] bg-[#0A0A1A] border border-slate-800 rounded-lg px-3 py-2">
                  {importNotice}
                </div>
              )}
            </div>

            {/* Inline Custom Skill Form */}
            {showCustomForm && (
              <form
                onSubmit={handleAddCustomSkill}
                className="mt-4 p-4 rounded-xl bg-[#0A0A1A] border border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">Thêm Skill mới</span>
                  <button
                    type="button"
                    onClick={() => setShowCustomForm(false)}
                    className="text-gray-400 hover:text-white"
                    aria-label="Đóng biểu mẫu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Tên skill (vd: Viết kịch bản Video TikTok)"
                  required
                  className="w-full px-3 py-2 rounded-lg bg-[#161625] border border-slate-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00D9E0]"
                />
                <input
                  type="text"
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  placeholder="Mô tả ngắn (không bắt buộc)"
                  className="w-full px-3 py-2 rounded-lg bg-[#161625] border border-slate-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00D9E0]"
                />
                <textarea
                  value={customContent}
                  onChange={(e) => setCustomContent(e.target.value)}
                  placeholder="Nhập nội dung kiến thức, quy trình hoặc prompt của skill..."
                  rows={4}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-[#161625] border border-slate-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00D9E0]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomForm(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-300 hover:text-white whitespace-nowrap shrink-0"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg text-xs font-bold text-[#0A0A1A] bg-[#00F5A0] hover:bg-[#00D9E0] transition-colors whitespace-nowrap shrink-0"
                  >
                    Lưu vào bộ não
                  </button>
                </div>
              </form>
            )}

            {/* Search Skills */}
            <div className="mt-4 relative">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm skill theo tên hoặc đường dẫn..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0A0A1A] border border-slate-800 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00D9E0]"
              />
            </div>

            {/* Skill List */}
            <div className="mt-4 flex-1 overflow-y-auto max-h-[380px] space-y-2.5 pr-1">
              {filteredSkills.length === 0 ? (
                <div className="text-center py-10 px-4 border border-dashed border-slate-800 rounded-xl">
                  <p className="text-sm text-gray-400">
                    Chưa có skill nào khớp bộ lọc. Hãy chọn thư mục từ máy tính hoặc tạo skill mới.
                  </p>
                </div>
              ) : (
                filteredSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className={`p-3.5 rounded-xl border transition-colors duration-150 ${
                      skill.active
                        ? 'bg-[#0A0A1A] border-slate-700/90'
                        : 'bg-[#0A0A1A]/50 border-slate-800/60 opacity-65'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleSkill(skill.id)}
                        className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                            skill.active
                              ? 'bg-[#00F5A0] border-[#00F5A0] text-[#0A0A1A]'
                              : 'border-slate-600 bg-transparent'
                          }`}
                        >
                          {skill.active && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-white truncate">
                            {skill.name}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5 truncate">
                            {skill.source === 'computer'
                              ? `Thư mục: ${skill.folderName || 'Máy tính'}`
                              : skill.source === 'custom'
                              ? 'Tự tạo'
                              : 'Khóa học'}{' '}
                            · {skill.path} ·{' '}
                            <span className="tabular-nums">
                              {formatCharCount(skill.content.length)} ký tự
                            </span>
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewSkill(skill)}
                          title="Xem nội dung skill"
                          className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-slate-800 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSkill(skill.id)}
                          title="Xóa skill"
                          className="p-1.5 rounded-md text-gray-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {skill.description && (
                      <p className="text-xs text-gray-400 mt-2 pl-6 line-clamp-2">
                        {skill.description}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Footer Actions for Skill Brain */}
            <div className="mt-4 pt-3 border-t border-slate-800/90 flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={handleResetAllDefaults}
                className="text-gray-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Khôi phục mặc định
              </button>
              {computerSkillCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearComputerSkills}
                  className="text-gray-400 hover:text-red-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Xóa skill máy tính
                </button>
              )}
            </div>
          </div>

          {/* Right Panel: Interactive AI Agent Chat (7 columns) */}
          <div className="lg:col-span-7 bg-[#161625] rounded-2xl border border-slate-800 flex flex-col min-h-[580px] max-h-[680px]">
            {/* Chat Header */}
            <div className="px-5 py-4 border-b border-slate-800/90 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-montserrat font-bold text-lg text-white truncate">
                  Trợ lý AI Agent
                </h3>
                <p className="text-xs text-gray-400 tabular-nums truncate">
                  Đang nạp {activeSkills.length} skill trong bộ não · Sẵn sàng trả lời theo ngữ cảnh thư mục
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetChat}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-300 bg-[#0A0A1A] border border-slate-800 hover:border-slate-600 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm mới</span>
              </button>
            </div>

            {/* Message History */}
            <div
              ref={chatScrollRef}
              className="flex-1 overflow-y-auto p-5 space-y-4"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-[#007BFF]/20 border border-blue-500/30 text-white'
                        : 'bg-[#0A0A1A] border border-slate-800 text-gray-200'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    ) : (
                      <div>
                        {msg.text ? (
                          <FormattedMessage text={msg.text} />
                        ) : (
                          <p className="text-sm text-gray-400">
                            Đang đọc bộ não Skill và tổng hợp câu trả lời...
                          </p>
                        )}
                        {!msg.isStreaming && msg.text && msg.id !== 'welcome-msg' && (
                          <div className="mt-2 pt-2 border-t border-slate-800/70 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.text)}
                              className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors"
                            >
                              {copiedId === msg.id ? (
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
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Error Notice */}
            {chatError && (
              <div className="mx-5 mb-3 px-4 py-2.5 rounded-xl bg-red-950/50 border border-red-800/70 text-xs text-red-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{chatError}</span>
              </div>
            )}

            {/* Quick Suggested Prompts */}
            <div className="px-5 pb-2 flex flex-wrap gap-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isSending}
                  onClick={() => sendMessage(prompt)}
                  className="px-3 py-1.5 rounded-lg text-xs text-gray-300 bg-[#0A0A1A] border border-slate-800 hover:border-[#00D9E0]/60 hover:text-white transition-colors disabled:opacity-50 text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Chat Input Bar */}
            <div className="p-4 border-t border-slate-800/90">
              <div className="flex items-end gap-3">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Hỏi AI Agent hoặc yêu cầu áp dụng skill vừa nạp từ thư mục..."
                  rows={2}
                  className="flex-1 resize-none px-4 py-3 rounded-xl bg-[#0A0A1A] border border-slate-800 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00D9E0]"
                />
                {isSending ? (
                  <button
                    type="button"
                    onClick={handleStopStreaming}
                    className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Square className="w-4 h-4" />
                    <span>Dừng</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!inputValue.trim()}
                    onClick={() => sendMessage()}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#00D9E0] text-[#0A0A1A] text-sm font-bold inline-flex items-center gap-2 disabled:opacity-40 hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>Gửi</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skill Content Preview Modal */}
      {previewSkill && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setPreviewSkill(null)}
        >
          <div
            className="bg-[#161625] border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[80vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-800 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h4 className="font-montserrat font-bold text-lg text-white truncate">
                  {previewSkill.name}
                </h4>
                <p className="text-xs text-gray-400 mt-0.5 truncate">
                  {previewSkill.path} · {formatCharCount(previewSkill.content.length)} ký tự
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewSkill(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-slate-800 transition-colors"
                aria-label="Đóng xem trước"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 bg-[#0A0A1A]">
              <pre className="whitespace-pre-wrap text-sm text-gray-200 font-mono leading-relaxed">
                {previewSkill.content}
              </pre>
            </div>
            <div className="px-6 py-3 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewSkill(null)}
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

export default AiAgentSection;
