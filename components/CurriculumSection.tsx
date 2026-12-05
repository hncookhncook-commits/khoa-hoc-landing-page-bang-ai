import React, { useState } from 'react';

interface AccordionItemProps {
  title: string;
  content: string;
  isOpen: boolean;
  onClick: () => void;
}

const AccordionItem: React.FC<AccordionItemProps> = ({ title, content, isOpen, onClick }) => {
  return (
    <div className="border border-gray-800 rounded-lg mb-4 overflow-hidden bg-[#161625]">
      <button
        onClick={onClick}
        className="w-full flex justify-between items-center text-left p-6 hover:bg-gray-800/20 transition-colors"
      >
        <span className="text-xl font-bold text-blue-300">{title}</span>
        <span className="text-3xl text-gray-500 transform transition-transform duration-300" style={{ transform: isOpen ? 'rotate(45deg)' : 'rotate(0)' }}>
          +
        </span>
      </button>
      <div
        className={`grid transition-all duration-500 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
           <p className="p-6 pt-0 text-gray-400">
             {content}
           </p>
        </div>
      </div>
    </div>
  );
};


const curriculumData = [
    { title: "Module 1: Tư duy nền tảng", content: "Bí mật của một Landing Page chuyển đổi cao. Phân tích tâm lý khách hàng và xác định điểm chạm 'chí mạng' để thôi miên họ hành động." },
    { title: "Module 2: Vũ khí AI", content: "Làm chủ bộ công cụ AI mạnh nhất để tạo hình ảnh, video, và bố cục landing page chỉ trong vài phút mà không cần biết code hay thiết kế." },
    { title: "Module 3: Phù thủy nội dung", content: "Dùng ChatGPT và các AI chuyên biệt để viết tiêu đề, kịch bản bán hàng, và lời kêu gọi hành động có sức sát thương cao, đánh trúng insight khách hàng." },
    { title: "Module 4: Thực chiến sản phẩm vật lý", content: "Case study từ A-Z tạo landing page bán hàng gia dụng HNCook, tối ưu hình ảnh, mô tả sản phẩm để tăng tỷ lệ chốt đơn." },
    { title: "Module 5: Thực chiến sản phẩm số", content: "Case study xây dựng landing page bán khóa học/dịch vụ. Chiến lược tạo phễu, thu thập email và biến khách truy cập thành khách hàng trung thành." },
    { title: "Module 6: Tối ưu & Nhân bản", content: "Đọc hiểu các chỉ số quảng cáo, A/B testing để tối ưu hiệu quả và chiến lược phát triển sự nghiệp Freelancer với kỹ năng vua này." },
];

const CurriculumSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleClick = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };
  
  return (
    <section className="py-24 bg-[#161625]">
      <div className="container mx-auto px-6">
        <h2 className="text-4xl md:text-5xl font-extrabold text-center uppercase font-montserrat mb-16 text-white">
          LỘ TRÌNH TỪ <span className="text-gradient-primary">SỐ 0 ĐẾN CHUYÊN GIA</span>
        </h2>
        <div className="max-w-3xl mx-auto">
          {curriculumData.map((item, index) => (
            <AccordionItem
              key={index}
              title={item.title}
              content={item.content}
              isOpen={openIndex === index}
              onClick={() => handleClick(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default CurriculumSection;