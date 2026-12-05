import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  MessageCircle,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  Sparkles,
} from 'lucide-react';

interface VillaPhoto {
  src: string;
  title: string;
  caption: string;
}

const VILLA_PHOTOS: VillaPhoto[] = [
  {
    src: '/assets/aistudio/1796387984253_2232253674302841145_9192109722442246739_477cf3eb7d33bfa39b5f7ea9c94713e4_468afda9.jpg',
    title: 'Phòng khách tầng 1 · Nội thất gỗ cao cấp',
    caption: 'Không gian tiếp khách rộng thoáng, ốp gỗ tự nhiên kết hợp vách đá và hệ trần giật cấp sang trọng.',
  },
  {
    src: '/assets/aistudio/1796387984157_2232253674302841145_9192109722442246739_259a4a91c3c7b6ad50fbdbff2b1e4f14_ec6986ff.jpg',
    title: 'Sân vườn riêng · Tiểu cảnh thư giãn',
    caption: 'Sân vườn riêng tư xanh mát với giàn pergola gỗ, bàn trà ngoài trời, tường đá sỏi và ghế thư giãn.',
  },
  {
    src: '/assets/aistudio/1796387984216_2232253674302841145_9192109722442246739_903df8d9e24d9ec0fb0faacc53b60e1b_3f16d772.jpg',
    title: 'Phòng ngủ & Sinh hoạt tầng trên',
    caption: 'Sàn gỗ tự nhiên, cửa gỗ 2 cánh chắc chắn cùng hệ cửa sổ lớn đón ánh sáng tự nhiên cả ngày.',
  },
  {
    src: '/assets/aistudio/1796387984234_2232253674302841145_9192109722442246739_0fe59337140191d481f0fd6d5fece48f_d6edbab2.jpg',
    title: 'Toàn cảnh tầng 1 · Kết nối sân vườn',
    caption: 'Tầm nhìn mở từ phòng khách xuyên suốt ra khoảng sân vườn xanh, tặng toàn bộ nội thất gỗ cao cấp.',
  },
];

interface VillaShowcaseSectionProps {
  onLaunchAiCampaign?: (goalText: string) => void;
}

const VillaShowcaseSection: React.FC<VillaShowcaseSectionProps> = ({
  onLaunchAiCampaign,
}) => {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activePhoto = VILLA_PHOTOS[activePhotoIndex];

  const handlePrev = () => {
    setActivePhotoIndex((prev) => (prev === 0 ? VILLA_PHOTOS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActivePhotoIndex((prev) => (prev === VILLA_PHOTOS.length - 1 ? 0 : prev + 1));
  };

  const handleTriggerCampaign = () => {
    const campaignGoal =
      'Triển khai chiến dịch bán nhanh Biệt thự dân xây 4 tầng La Dương, Dương Nội, Hà Đông (198m², mặt tiền 13m, cách hồ 15m, hàng xóm KĐT Geleximco, tặng full nội thất gỗ cao cấp, sổ đỏ chính chủ, giá 21,5 tỷ giảm 6 tỷ) - Liên hệ xem nhà 0399937887';
    if (onLaunchAiCampaign) {
      onLaunchAiCampaign(campaignGoal);
    }
    const target = document.getElementById('ai-workforce');
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="biet-thu-la-duong"
      className="py-24 bg-[#0A0A1A] border-t border-slate-800/80"
    >
      <div className="container mx-auto px-6 max-w-6xl">
        {/* Top Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-8 border-b border-slate-800/90">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-[#00F5A0] mb-2">
              Bất Động Sản Thực Chiến · Giảm Sâu 6 Tỷ Cần Bán Nhanh
            </p>
            <h2 className="text-3xl md:text-5xl font-extrabold uppercase font-montserrat text-white leading-tight [text-wrap:balance]">
              Biệt Thự La Dương <span className="text-gradient-cta">198m² · 21,5 Tỷ</span>
            </h2>
            <p className="text-base text-gray-300 mt-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#00D9E0] shrink-0" />
              <span>La Dương, Dương Nội, Hà Đông · Hàng xóm KĐT Geleximco · 15m ra hồ</span>
            </p>
          </div>

          <div className="flex flex-col sm:items-end shrink-0">
            <p className="text-sm text-gray-400 tabular-nums">
              Giá trước điều chỉnh: <span className="line-through">27,5 tỷ</span> · Giảm 6 tỷ
            </p>
            <p className="text-4xl md:text-5xl font-black font-montserrat text-gradient-cta tabular-nums mt-1">
              21,5 Tỷ
            </p>
          </div>
        </div>

        {/* Main 2-Column Property Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Interactive 4-Photo Gallery (7 columns) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#161625] aspect-[4/3]">
              <img
                src={activePhoto.src}
                alt={activePhoto.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-white font-montserrat">
                    {activePhoto.title}
                  </p>
                  <p className="text-xs text-gray-300 mt-1">{activePhoto.caption}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  title="Phóng to ảnh"
                  className="p-2.5 rounded-lg bg-[#0A0A1A]/80 border border-slate-700 text-white hover:border-[#00D9E0] transition-colors shrink-0"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrev}
                aria-label="Ảnh trước"
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-black/60 text-white hover:bg-black/85 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Ảnh tiếp theo"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-black/60 text-white hover:bg-black/85 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* 4 Thumbnail Selector */}
            <div className="grid grid-cols-4 gap-3">
              {VILLA_PHOTOS.map((photo, idx) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`relative rounded-xl overflow-hidden border aspect-[4/3] transition-all ${
                    idx === activePhotoIndex
                      ? 'border-[#00F5A0] ring-1 ring-[#00F5A0]'
                      : 'border-slate-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Property Specs, Floor Layout & Contact CTAs (5 columns) */}
          <div className="lg:col-span-5 bg-[#161625] border border-slate-800 rounded-2xl p-6 md:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              {/* Key Numbers Strip */}
              <div className="grid grid-cols-3 gap-4 pb-5 border-b border-slate-800">
                <div>
                  <p className="text-xs text-gray-400">Diện tích</p>
                  <p className="text-xl font-bold text-white font-montserrat tabular-nums mt-0.5">
                    198 m²
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Mặt tiền</p>
                  <p className="text-xl font-bold text-white font-montserrat tabular-nums mt-0.5">
                    13 m
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Kết cấu</p>
                  <p className="text-xl font-bold text-white font-montserrat tabular-nums mt-0.5">
                    4 Tầng
                  </p>
                </div>
              </div>

              {/* Highlights */}
              <div>
                <h3 className="font-montserrat font-bold text-base text-white mb-3">
                  Ưu điểm nổi bật
                </h3>
                <ul className="space-y-2.5 text-sm text-gray-300">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#00F5A0] shrink-0 mt-1" />
                    <span>
                      Biệt thự dân xây kiên cố, sân vườn riêng thoáng đẹp,{' '}
                      <strong className="text-white">tặng full nội thất gỗ cao cấp</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#00F5A0] shrink-0 mt-1" />
                    <span>
                      Chỉ <strong className="text-white">15m ra hồ</strong>, đường ô tô thuận tiện, sát KĐT Geleximco.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#00F5A0] shrink-0 mt-1" />
                    <span>
                      <strong className="text-white">Sổ đỏ chính chủ</strong>, chủ cần bán nhanh, ưu tiên khách thiện chí.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Floor-by-Floor Structure */}
              <div className="pt-5 border-t border-slate-800">
                <h3 className="font-montserrat font-bold text-base text-white mb-3">
                  Công năng 4 tầng tối ưu
                </h3>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-800/70">
                    <span className="font-semibold text-[#00D9E0] shrink-0">Tầng 1</span>
                    <span className="text-gray-300 text-right">
                      Phòng khách, bếp, sân vườn riêng, WC
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-800/70">
                    <span className="font-semibold text-[#00D9E0] shrink-0">Tầng 2 – 3</span>
                    <span className="text-gray-300 text-right tabular-nums">
                      Mỗi tầng 3 phòng ngủ rộng (tổng 6 phòng ngủ)
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5">
                    <span className="font-semibold text-[#00D9E0] shrink-0">Tầng 4</span>
                    <span className="text-gray-300 text-right">Phòng thờ, sân phơi thoáng</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Contact & AI Campaign Actions */}
            <div className="pt-5 border-t border-slate-800 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href="tel:0399937887"
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#00D9E0] text-[#0A0A1A] font-extrabold text-sm hover:opacity-95 transition-opacity tabular-nums whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>Gọi: 0399937887</span>
                </a>
                <a
                  href="https://zalo.me/0399937887"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#0A0A1A] border border-slate-700 hover:border-[#00D9E0] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4 text-[#00D9E0] shrink-0" />
                  <span>Xem nhà qua Zalo</span>
                </a>
              </div>

              <button
                type="button"
                onClick={handleTriggerCampaign}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0A0A1A] border border-slate-800 hover:border-[#00F5A0]/70 text-xs font-medium text-gray-300 hover:text-white transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#00F5A0] shrink-0" />
                <span>Giao 52 AI Agents lên chiến dịch bán biệt thự này</span>
              </button>

              <p className="text-xs text-gray-400 text-center">
                #duythanhbds · #laduong · #duongnoi · #hadong · #bietthu
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-5xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-12 right-0 p-2 rounded-lg text-gray-300 hover:text-white"
              aria-label="Đóng ảnh phóng to"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={activePhoto.src}
              alt={activePhoto.title}
              className="w-full max-h-[80vh] object-contain rounded-xl border border-slate-800 bg-black"
            />
            <div className="mt-3 flex items-center justify-between gap-4 text-white">
              <div>
                <p className="font-montserrat font-bold text-base">{activePhoto.title}</p>
                <p className="text-xs text-gray-400">{activePhoto.caption}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="p-2 rounded-lg bg-[#161625] border border-slate-700 hover:border-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="p-2 rounded-lg bg-[#161625] border border-slate-700 hover:border-white"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default VillaShowcaseSection;
