
import React from 'react';

const InstructorSection: React.FC = () => {
  return (
    <section className="py-24 bg-[#161625]">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/3 w-full flex justify-center">
            <img 
              src="/assets/aistudio/1795667553665_9192109722442246739_9192109722442246739_4ee586a646e25e5b44e81c2758330f4a_67fdd277.jpg" 
              alt="Nguyễn Duy Thành (hncook)" 
              className="rounded-xl object-cover object-center w-full max-w-sm aspect-[4/5] shadow-2xl border border-slate-800"
            />
          </div>
          <div className="md:w-2/3 w-full">
            <h2 className="text-4xl md:text-5xl font-extrabold uppercase font-montserrat text-gradient-primary mb-6">
              HỌC TỪ NGƯỜI LÀM THẬT, BÁN HÀNG THẬT
            </h2>
            <p className="text-lg text-gray-300 leading-relaxed">
              Tôi là Nguyễn Duy Thành (hncook). Không phải là một người dạy lý thuyết, tôi là chuyên gia đã áp dụng AI để xây dựng hệ thống kinh doanh online thực tế cho thương hiệu HNCook. Trong khóa học này, tôi sẽ trao cho bạn chính xác những gì tôi đang làm để tạo ra landing page có tỷ lệ chuyển đổi cao và biến nó thành cỗ máy bán hàng tự động.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InstructorSection;