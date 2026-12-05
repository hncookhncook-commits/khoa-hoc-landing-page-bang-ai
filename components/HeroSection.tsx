import React from 'react';

const CheckIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#00D9E0] mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const HeroSection: React.FC = () => {
  return (
    <section className="hero-bg flex items-center py-20 md:py-28">
      {/* Faint Background Image Layer */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-10 blur-sm z-0"
        style={{ backgroundImage: "url('https://i.imgur.com/Jkm4jxw.jpeg')" }}
        aria-hidden="true"
      ></div>

      <div className="container mx-auto px-6 content-wrapper">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

          {/* Text Content */}
          <div className="text-center md:text-left min-w-0">
            <h1 className="text-4xl sm:text-5xl md:text-7xl break-words font-black uppercase font-montserrat tracking-tight text-white mb-6 animate-fade-in-down">
              KIẾN TẠO THU NHẬP 
              <span className="block text-gradient-primary mt-2">ĐỘT PHÁ TỪ AI</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-300 font-medium max-w-2xl mx-auto md:mx-0 mb-10 animate-fade-in-up">
              Công thức tạo Landing Page bán hàng ngàn đơn từ chuyên gia thực chiến Nguyễn Duy Thành (hncook)
            </p>
            <div className="flex flex-col items-center md:items-start space-y-4 mb-12">
              <div className="flex items-center text-lg">
                <CheckIcon />
                <span>Không cần biết thiết kế hay code.</span>
              </div>
              <div className="flex items-center text-lg">
                <CheckIcon />
                <span>Tiết kiệm 90% thời gian & chi phí.</span>
              </div>
              <div className="flex items-center text-lg">
                <CheckIcon />
                <span>Áp dụng cho mọi sản phẩm/dịch vụ.</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center md:justify-start gap-3">
              <a 
                href="#offer"
                className="cta-button inline-block text-lg sm:text-xl py-4 sm:py-5 px-6 sm:px-9 rounded-lg shadow-lg text-center sm:whitespace-nowrap max-w-full"
              >
                ĐĂNG KÝ HỌC VỚI ƯU ĐÃI 70%
              </a>
              <a
                href="#biet-thu-la-duong"
                className="inline-flex items-center justify-center py-4 px-5 rounded-lg border border-slate-700 text-gray-200 hover:border-[#00F5A0] hover:text-white transition-colors text-sm font-medium whitespace-nowrap shrink-0"
              >
                Biệt thự La Dương 198m²
              </a>
              <a
                href="#ai-agent"
                className="inline-flex items-center justify-center py-4 px-5 rounded-lg border border-slate-700 text-gray-200 hover:border-[#00D9E0] hover:text-white transition-colors text-sm font-medium whitespace-nowrap shrink-0"
              >
                Bộ não Skill
              </a>
              <a
                href="#ai-workforce"
                className="inline-flex items-center justify-center py-4 px-5 rounded-lg border border-slate-700 text-gray-200 hover:border-[#00F5A0] hover:text-white transition-colors text-sm font-medium whitespace-nowrap shrink-0"
              >
                Giao việc 52 AI Agents
              </a>
            </div>
          </div>

          {/* Image Content */}
          <div className="flex justify-center order-first md:order-last">
            <img 
              src="https://plus.unsplash.com/premium_photo-1683121710572-7723bd2e235d?q=80&w=2070&auto=format&fit=crop"
              alt="AI-powered landing page creation"
              className="rounded-xl shadow-2xl shadow-blue-500/20 w-full max-w-md transform hover:scale-105 transition-transform duration-300"
            />
          </div>
          
        </div>
      </div>
    </section>
  );
};

export default HeroSection;