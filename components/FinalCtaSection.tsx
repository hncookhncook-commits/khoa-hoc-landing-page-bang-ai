
import React from 'react';

const FinalCtaSection: React.FC = () => {
  return (
    <section className="py-24">
      <div className="container mx-auto px-6 text-center">
        <h2 className="text-4xl md:text-5xl font-extrabold uppercase font-montserrat mb-6 text-white">
          Đừng để <span className="text-gradient-primary">đối thủ của bạn</span> đi trước.
        </h2>
        <p className="text-lg max-w-3xl mx-auto text-gray-300 mb-10">
          Nắm bắt kỹ năng của tương lai ngay hôm nay để kiến tạo sự nghiệp và nguồn thu nhập mà bạn hằng mong ước.
        </p>
        <a 
          href="#offer"
          className="cta-button inline-block text-xl py-5 px-14 rounded-lg shadow-lg"
        >
          ĐĂNG KÝ HỌC NGAY VỚI GIÁ 3 TRIỆU
        </a>
      </div>
    </section>
  );
};

export default FinalCtaSection;