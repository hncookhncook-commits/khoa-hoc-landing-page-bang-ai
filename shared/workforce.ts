export interface AgentSkill {
  id: string;
  name: string;
  path: string;
  description: string;
  content: string;
  active: boolean;
  source: 'computer' | 'builtin' | 'custom';
  folderName?: string;
  updatedAt: number;
}

export type DepartmentId =
  | 'strategy'
  | 'content'
  | 'design'
  | 'tech'
  | 'growth';

export interface SubordinateAgentMeta {
  id: string;
  code: string;
  name: string;
  role: string;
  departmentId: DepartmentId;
  departmentName: string;
  specialty: string;
}

export interface TimeBlockPlan {
  id: string;
  timeRange: string;
  period: string;
  title: string;
  objective: string;
  keyDeliverables: string[];
  priority: 'Cao' | 'Trung bình';
}

export interface DepartmentDirective {
  departmentId: DepartmentId;
  departmentName: string;
  directive: string;
}

export interface ChiefOfStaffPlan {
  dateLabel: string;
  chiefRoleLabel: string;
  executiveSummary: string;
  topPriorities: string[];
  timeBlocks: TimeBlockPlan[];
  departmentDirectives: DepartmentDirective[];
}

export type AgentExecutionStatus = 'idle' | 'assigned' | 'running' | 'completed' | 'error';

export interface SubordinateTaskState {
  agentId: string;
  assignedTask: string;
  timeSlot: string;
  priority: 'Cao' | 'Trung bình';
  expectedOutput: string;
  status: AgentExecutionStatus;
  resultOutput: string;
  detailedOutput?: string;
  errorMessage?: string;
}

export const DEPARTMENT_LIST: { id: DepartmentId; name: string; shortName: string }[] = [
  { id: 'strategy', name: 'Phòng Chiến lược & Nghiên cứu', shortName: 'Chiến lược' },
  { id: 'content', name: 'Phòng Nội dung & Copywriting', shortName: 'Nội dung' },
  { id: 'design', name: 'Phòng Thiết kế & Trải nghiệm', shortName: 'Thiết kế' },
  { id: 'tech', name: 'Phòng Kỹ thuật & Tự động hóa', shortName: 'Kỹ thuật' },
  { id: 'growth', name: 'Phòng Tăng trưởng & Vận hành', shortName: 'Tăng trưởng' },
];

export const SUBORDINATE_AGENTS: SubordinateAgentMeta[] = [
  // 1. Chiến lược & Nghiên cứu (10)
  { id: 'ag-01', code: 'AG-01', name: 'Agent Phân Tích Thị Trường', role: 'Market Analyst', departmentId: 'strategy', departmentName: 'Phòng Chiến lược & Nghiên cứu', specialty: 'Đo lường nhu cầu và xu hướng thị trường mục tiêu' },
  { id: 'ag-02', code: 'AG-02', name: 'Agent Nghiên Cứu Đối Thủ', role: 'Competitor Researcher', departmentId: 'strategy', departmentName: 'Phòng Chiến lược & Nghiên cứu', specialty: 'Phân tích điểm mạnh, điểm yếu và thông điệp đối thủ' },
  { id: 'ag-03', code: 'AG-03', name: 'Agent Chân Dung Khách Hàng', role: 'ICP Strategist', departmentId: 'strategy', departmentName: 'Phòng Chiến lược & Nghiên cứu', specialty: 'Xây dựng hồ sơ khách hàng lý tưởng và hành vi mua' },
  { id: 'ag-04', code: 'AG-04', name: 'Agent Khai Thác Insight', role: 'Insight Miner', departmentId: 'strategy', departmentName: 'Phòng Chiến lược & Nghiên cứu', specialty: 'Tìm ra nỗi đau thầm kín và động lực ra quyết định' },
  { id: 'ag-05', code: 'AG-05', name: 'Agent Định Vị Thương Hiệu', role: 'Brand Positioner', departmentId: 'strategy', departmentName: 'Phòng Chiến lược & Nghiên cứu', specialty: 'Xác lập lợi thế cạnh tranh khác biệt (USP)' },
  { id: 'ag-06', code: 'AG-06', name: 'Agent Kiến Trúc Phễu Bán Hàng', role: 'Funnel Architect', departmentId: 'strategy', departmentName: 'Phòng Chiến lược & Nghiên cứu', specialty: 'Thiết kế hành trình từ lượt xem đến chốt đơn' },
  { id: 'ag-07', code: 'AG-07', name: 'Agent Thiết Kế Gói Ưu Đãi', role: 'Offer Designer', departmentId: 'strategy', departmentName: 'Phòng Chiến lược & Nghiên cứu', specialty: 'Cấu trúc quà tặng, cam kết và lý do mua ngay' },
  { id: 'ag-08', code: 'AG-08', name: 'Agent Chiến Lược Neo Giá', role: 'Pricing Strategist', departmentId: 'strategy', departmentName: 'Phòng Chiến lược & Nghiên cứu', specialty: 'Thiết kế bậc giá và tỷ lệ chiết khấu tối ưu' },
  { id: 'ag-09', code: 'AG-09', name: 'Agent Lập Kế Hoạch Ra Mắt', role: 'Launch Planner', departmentId: 'strategy', departmentName: 'Phòng Chiến lược & Nghiên cứu', specialty: 'Sắp xếp cột mốc triển khai chiến dịch trong ngày' },
  { id: 'ag-10', code: 'AG-10', name: 'Agent Kiểm Soát Rủi Ro', role: 'Risk Auditor', departmentId: 'strategy', departmentName: 'Phòng Chiến lược & Nghiên cứu', specialty: 'Rà soát điểm nghẽn chuyển đổi và tuân thủ chính sách' },

  // 2. Nội dung & Copywriting (11)
  { id: 'ag-11', code: 'AG-11', name: 'Agent Viết Tiêu Đề Hero', role: 'Headline Writer', departmentId: 'content', departmentName: 'Phòng Nội dung & Copywriting', specialty: 'Sáng tạo tiêu đề chính thu hút trong 3 giây đầu' },
  { id: 'ag-12', code: 'AG-12', name: 'Agent Kể Chuyện Thương Hiệu', role: 'Storyteller', departmentId: 'content', departmentName: 'Phòng Nội dung & Copywriting', specialty: 'Viết câu chuyện chuyên gia và uy tín thực chiến' },
  { id: 'ag-13', code: 'AG-13', name: 'Agent Soạn Sales Copy', role: 'Conversion Copywriter', departmentId: 'content', departmentName: 'Phòng Nội dung & Copywriting', specialty: 'Viết nội dung thuyết phục theo khung PAS / AIDA' },
  { id: 'ag-14', code: 'AG-14', name: 'Agent Tối Ưu Nút CTA', role: 'CTA Optimizer', departmentId: 'content', departmentName: 'Phòng Nội dung & Copywriting', specialty: 'Viết lời kêu gọi hành động thúc đẩy nhấp chuột' },
  { id: 'ag-15', code: 'AG-15', name: 'Agent Mô Tả Sản Phẩm Vật Lý', role: 'Physical Product Copy', departmentId: 'content', departmentName: 'Phòng Nội dung & Copywriting', specialty: 'Biến thông số kỹ thuật thành lợi ích thực tế' },
  { id: 'ag-16', code: 'AG-16', name: 'Agent Nội Dung Sản Phẩm Số', role: 'Digital Product Copy', departmentId: 'content', departmentName: 'Phòng Nội dung & Copywriting', specialty: 'Soạn đề cương khóa học và giá trị chuyển hóa' },
  { id: 'ag-17', code: 'AG-17', name: 'Agent Xử Lý Từ Chối & FAQ', role: 'Objection Handler', departmentId: 'content', departmentName: 'Phòng Nội dung & Copywriting', specialty: 'Giải đáp thắc mắc để xóa bỏ rào cản mua hàng' },
  { id: 'ag-18', code: 'AG-18', name: 'Agent Soạn Chuỗi Email', role: 'Email Sequence Writer', departmentId: 'content', departmentName: 'Phòng Nội dung & Copywriting', specialty: 'Viết chuỗi email nhắc ưu đãi và nuôi dưỡng khách' },
  { id: 'ag-19', code: 'AG-19', name: 'Agent Kịch Bản Video Ngắn', role: 'Short Video Scripter', departmentId: 'content', departmentName: 'Phòng Nội dung & Copywriting', specialty: 'Viết kịch bản TikTok/Reels kéo lưu lượng về trang' },
  { id: 'ag-20', code: 'AG-20', name: 'Agent Nội Dung Bằng Chứng Xã Hội', role: 'Social Proof Editor', departmentId: 'content', departmentName: 'Phòng Nội dung & Copywriting', specialty: 'Biên tập case study và phản hồi khách hàng' },
  { id: 'ag-21', code: 'AG-21', name: 'Agent Chuẩn Hóa Văn Phong', role: 'Tone & Voice Editor', departmentId: 'content', departmentName: 'Phòng Nội dung & Copywriting', specialty: 'Kiểm tra sự nhất quán ngôn từ trên toàn trang' },

  // 3. Thiết kế & Trải nghiệm (10)
  { id: 'ag-22', code: 'AG-22', name: 'Agent Kiến Trúc Wireframe', role: 'Wireframe Architect', departmentId: 'design', departmentName: 'Phòng Thiết kế & Trải nghiệm', specialty: 'Sắp xếp thứ tự các khối nội dung theo dòng đọc' },
  { id: 'ag-23', code: 'AG-23', name: 'Agent Tối Ưu Giao Diện Mobile', role: 'Mobile UX Designer', departmentId: 'design', departmentName: 'Phòng Thiết kế & Trải nghiệm', specialty: 'Đảm bảo hiển thị sắc nét và thao tác ngón tay' },
  { id: 'ag-24', code: 'AG-24', name: 'Agent Phối Màu & Tương Phản', role: 'Color & Contrast Lead', departmentId: 'design', departmentName: 'Phòng Thiết kế & Trải nghiệm', specialty: 'Cân bằng nền tối, điểm nhấn CTA và độ tương phản' },
  { id: 'ag-25', code: 'AG-25', name: 'Agent Phân Cấp Kiểu Chữ', role: 'Typography Director', departmentId: 'design', departmentName: 'Phòng Thiết kế & Trải nghiệm', specialty: 'Thiết lập kích thước tiêu đề, thân bài và khoảng cách' },
  { id: 'ag-26', code: 'AG-26', name: 'Agent Chỉ Đạo Hình Ảnh AI', role: 'Visual Prompt Director', departmentId: 'design', departmentName: 'Phòng Thiết kế & Trải nghiệm', specialty: 'Viết prompt tạo ảnh sản phẩm và banner đồng nhất' },
  { id: 'ag-27', code: 'AG-27', name: 'Agent Thiết Kế Khối So Sánh', role: 'Comparison UI Designer', departmentId: 'design', departmentName: 'Phòng Thiết kế & Trải nghiệm', specialty: 'Trực quan hóa bảng giá và lợi ích trước - sau' },
  { id: 'ag-28', code: 'AG-28', name: 'Agent Điều Phối Chuyển Động', role: 'Motion Specialist', departmentId: 'design', departmentName: 'Phòng Thiết kế & Trải nghiệm', specialty: 'Thiết kế hiệu ứng cuộn và phản hồi nút bấm mượt mà' },
  { id: 'ag-29', code: 'AG-29', name: 'Agent Kiểm Tra Khả Năng Truy Cập', role: 'Accessibility Checker', departmentId: 'design', departmentName: 'Phòng Thiết kế & Trải nghiệm', specialty: 'Đảm bảo nhãn nút, alt ảnh và độ đọc rõ ràng' },
  { id: 'ag-30', code: 'AG-30', name: 'Agent Thiết Kế Form Chốt Đơn', role: 'Checkout Form Designer', departmentId: 'design', departmentName: 'Phòng Thiết kế & Trải nghiệm', specialty: 'Giảm tối đa bước điền thông tin đăng ký' },
  { id: 'ag-31', code: 'AG-31', name: 'Agent Tối Ưu Tỷ Lệ Chuyển Đổi', role: 'CRO Specialist', departmentId: 'design', departmentName: 'Phòng Thiết kế & Trải nghiệm', specialty: 'Đặt điểm neo chú ý và khoảng thở thị giác chuẩn' },

  // 4. Kỹ thuật & Tự động hóa (10)
  { id: 'ag-32', code: 'AG-32', name: 'Agent Triển Khai Frontend', role: 'Frontend Builder', departmentId: 'tech', departmentName: 'Phòng Kỹ thuật & Tự động hóa', specialty: 'Xây dựng cấu trúc HTML/React sạch và chuẩn hóa' },
  { id: 'ag-33', code: 'AG-33', name: 'Agent Tích Hợp Bộ Đếm Ngược', role: 'Urgency Timer Engineer', departmentId: 'tech', departmentName: 'Phòng Kỹ thuật & Tự động hóa', specialty: 'Thiết lập đồng hồ đếm ngược ưu đãi theo phiên' },
  { id: 'ag-34', code: 'AG-34', name: 'Agent Kết Nối Webhook & CRM', role: 'CRM Integrator', departmentId: 'tech', departmentName: 'Phòng Kỹ thuật & Tự động hóa', specialty: 'Đẩy dữ liệu khách đăng ký về Google Sheets / CRM' },
  { id: 'ag-35', code: 'AG-35', name: 'Agent Cấu Hình Đo Lường Pixel', role: 'Tracking Engineer', departmentId: 'tech', departmentName: 'Phòng Kỹ thuật & Tự động hóa', specialty: 'Gắn sự kiện PageView, Lead và Purchase chính xác' },
  { id: 'ag-36', code: 'AG-36', name: 'Agent Tối Ưu SEO & Meta', role: 'Technical SEO', departmentId: 'tech', departmentName: 'Phòng Kỹ thuật & Tự động hóa', specialty: 'Cấu hình thẻ tiêu đề, mô tả, OpenGraph và Schema' },
  { id: 'ag-37', code: 'AG-37', name: 'Agent Thiết Lập A/B Testing', role: 'Experiment Engineer', departmentId: 'tech', departmentName: 'Phòng Kỹ thuật & Tự động hóa', specialty: 'Chia lưu lượng thử nghiệm 2 phiên bản tiêu đề' },
  { id: 'ag-38', code: 'AG-38', name: 'Agent Tự Động Hóa Chatbot', role: 'Bot Flow Engineer', departmentId: 'tech', departmentName: 'Phòng Kỹ thuật & Tự động hóa', specialty: 'Kết nối luồng trả lời tự động cho khách mới' },
  { id: 'ag-39', code: 'AG-39', name: 'Agent Tích Hợp Thanh Toán', role: 'Payment Integrator', departmentId: 'tech', departmentName: 'Phòng Kỹ thuật & Tự động hóa', specialty: 'Thiết lập mã QR chuyển khoản và xác nhận đơn' },
  { id: 'ag-40', code: 'AG-40', name: 'Agent Kiểm Tra Hiệu Năng', role: 'Performance Auditor', departmentId: 'tech', departmentName: 'Phòng Kỹ thuật & Tự động hóa', specialty: 'Tối ưu dung lượng ảnh và thời gian tải trang < 2s' },
  { id: 'ag-41', code: 'AG-41', name: 'Agent Xuất Bản & Tên Miền', role: 'Deployment Ops', departmentId: 'tech', departmentName: 'Phòng Kỹ thuật & Tự động hóa', specialty: 'Kiểm tra SSL, tên miền và phát hành bản chính thức' },

  // 5. Tăng trưởng & Vận hành (11)
  { id: 'ag-42', code: 'AG-42', name: 'Agent Triển Khai Facebook Ads', role: 'Meta Ads Buyer', departmentId: 'growth', departmentName: 'Phòng Tăng trưởng & Vận hành', specialty: 'Lên cấu trúc chiến dịch chuyển đổi và tệp target' },
  { id: 'ag-43', code: 'AG-43', name: 'Agent Triển Khai TikTok Ads', role: 'TikTok Ads Buyer', departmentId: 'growth', departmentName: 'Phòng Tăng trưởng & Vận hành', specialty: 'Thiết lập nhóm quảng cáo video ngắn và tối ưu CPA' },
  { id: 'ag-44', code: 'AG-44', name: 'Agent Triển Khai Google Ads', role: 'Search Ads Specialist', departmentId: 'growth', departmentName: 'Phòng Tăng trưởng & Vận hành', specialty: 'Chọn bộ từ khóa có ý định mua hàng cao' },
  { id: 'ag-45', code: 'AG-45', name: 'Agent Tối Ưu Ngân Sách & ROAS', role: 'ROAS Controller', departmentId: 'growth', departmentName: 'Phòng Tăng trưởng & Vận hành', specialty: 'Phân bổ ngân sách theo nhóm quảng cáo hiệu quả' },
  { id: 'ag-46', code: 'AG-46', name: 'Agent Phân Tích Chỉ Số Ngày', role: 'Daily Data Analyst', departmentId: 'growth', departmentName: 'Phòng Tăng trưởng & Vận hành', specialty: 'Theo dõi CTR, CPC, tỷ lệ chuyển đổi theo giờ' },
  { id: 'ag-47', code: 'AG-47', name: 'Agent Kịch Bản Chốt Đơn Zalo', role: 'Sales Closer', departmentId: 'growth', departmentName: 'Phòng Tăng trưởng & Vận hành', specialty: 'Soạn mẫu tin nhắn tư vấn chốt đơn qua Zalo/Hotline' },
  { id: 'ag-48', code: 'AG-48', name: 'Agent Thu Thập Đánh Giá', role: 'Review Collector', departmentId: 'growth', departmentName: 'Phòng Tăng trưởng & Vận hành', specialty: 'Thiết kế quy trình xin feedback sau mua hàng' },
  { id: 'ag-49', code: 'AG-49', name: 'Agent Chiến Lược Upsell', role: 'Retention Strategist', departmentId: 'growth', departmentName: 'Phòng Tăng trưởng & Vận hành', specialty: 'Đề xuất sản phẩm mua kèm nâng cao giá trị đơn' },
  { id: 'ag-50', code: 'AG-50', name: 'Agent Hỗ Trợ Cộng Tác Viên', role: 'Affiliate Coordinator', departmentId: 'growth', departmentName: 'Phòng Tăng trưởng & Vận hành', specialty: 'Chuẩn bị bộ tài liệu và link giới thiệu cho CTV' },
  { id: 'ag-51', code: 'AG-51', name: 'Agent Tổng Hợp Báo Cáo Ngày', role: 'Daily Reporter', departmentId: 'growth', departmentName: 'Phòng Tăng trưởng & Vận hành', specialty: 'Tổng hợp kết quả 5 phòng ban trình Chánh văn phòng' },
  { id: 'ag-52', code: 'AG-52', name: 'Agent Kiểm Duyệt Chất Lượng', role: 'Quality Assurance', departmentId: 'growth', departmentName: 'Phòng Tăng trưởng & Vận hành', specialty: 'Nghiệm thu chéo toàn bộ đầu ra trước khi bàn giao' },
];
