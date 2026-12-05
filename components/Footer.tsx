import React, { useState } from 'react';
import { Copy, Check, Share2, Phone } from 'lucide-react';

const SHARED_APP_URL =
  'https://ais-pre-g2qnagtk62gkdrcwdljejn-540172320108.asia-southeast1.run.app';

const Footer: React.FC = () => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPost, setCopiedPost] = useState(false);

  const shareUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : SHARED_APP_URL;

  const facebookShareHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    shareUrl
  )}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopySocialPost = async () => {
    const postText = [
      '🔥 GIẢM 6 TỶ – BIỆT THỰ LA DƯƠNG 198M² GIÁ 21,5 TỶ 🔥',
      'Biệt thự dân xây 4 tầng, mặt tiền 13m tại La Dương, Dương Nội, Hà Đông. Sân vườn riêng, tặng full nội thất gỗ cao cấp, 15m ra hồ, hàng xóm KĐT Geleximco, sổ đỏ chính chủ.',
      `👉 Xem ảnh thực tế & chi tiết tại: ${shareUrl}`,
      '📞 Liên hệ xem nhà: 0399937887 (Zalo)',
      '#duythanhbds #laduong #duongnoi #hadong #bietthu',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(postText);
      setCopiedPost(true);
      setTimeout(() => setCopiedPost(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <footer className="bg-black py-12 border-t border-slate-900">
      <div className="container mx-auto px-6 max-w-4xl text-center">
        {/* Quick Share Bar for Zalo & Facebook */}
        <div className="mb-8 p-6 rounded-2xl bg-[#111122] border border-slate-800/90">
          <p className="text-sm font-semibold text-white font-montserrat mb-1">
            Chia sẻ trang lên Zalo & Facebook
          </p>
          <p className="text-xs text-gray-400 mb-4 break-all">{shareUrl}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-[#0A0A1A] bg-gradient-to-r from-[#00F5A0] to-[#00D9E0] hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Đã sao chép link</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép link gửi Zalo</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopySocialPost}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-gray-200 bg-[#0A0A1A] border border-slate-700 hover:border-[#00D9E0] transition-colors whitespace-nowrap shrink-0"
            >
              {copiedPost ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#00F5A0]" />
                  <span className="text-[#00F5A0]">Đã chép bài đăng + link</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#00D9E0]" />
                  <span>Chép bài viết + link Facebook</span>
                </>
              )}
            </button>

            <a
              href={facebookShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Đăng lên Facebook</span>
            </a>
          </div>
        </div>

        <p className="text-gray-500 text-sm mb-4">
          Bản quyền © 2026 bởi Nguyễn Duy Thành (hncook · duythanhbds). Bảo lưu mọi quyền.
        </p>
        <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-400">
          <a
            href="tel:0399937887"
            className="inline-flex items-center gap-1.5 hover:text-[#00F5A0] transition-colors tabular-nums"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Hỗ trợ & Tư vấn: 0399937887</span>
          </a>
          <a
            href="https://zalo.me/0399937887"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#00D9E0] transition-colors tabular-nums"
          >
            Zalo: 0399937887
          </a>
          <a
            href="https://www.facebook.com/duythanh"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-blue-400 transition-colors"
          >
            Facebook: Duy Thành
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;