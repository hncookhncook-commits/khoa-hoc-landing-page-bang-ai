import React, { useState, useEffect } from 'react';

const CountdownTimer: React.FC<{ targetDate: Date }> = ({ targetDate }) => {
  const calculateTimeLeft = () => {
    const difference = +targetDate - +new Date();
    let timeLeft = {};

    if (difference > 0) {
      timeLeft = {
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }
    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearTimeout(timer);
  });

  const timeLabels: { [key: string]: string } = {
    hours: 'giờ',
    minutes: 'phút',
    seconds: 'giây',
  };

  const timerComponents = Object.keys(timeLeft).map((interval) => {
    if (!timeLeft[interval as keyof typeof timeLeft] && timeLeft[interval as keyof typeof timeLeft] !== 0) {
      return null;
    }

    return (
      <div key={interval} className="text-center">
        <div className="text-4xl md:text-6xl font-bold text-gradient-cta">
          {String(timeLeft[interval as keyof typeof timeLeft]).padStart(2, '0')}
        </div>
        <div className="text-sm uppercase text-gray-400 mt-1">{timeLabels[interval]}</div>
      </div>
    );
  });

  return (
    <div className="flex justify-center space-x-4 md:space-x-8">
      {timerComponents.length ? timerComponents : <span>Ưu đãi đã kết thúc!</span>}
    </div>
  );
};


const OfferSection: React.FC = () => {
    const countdownDate = new Date(new Date().getTime() + 24 * 60 * 60 * 1000); // 24 hours from now

    return (
        <section id="offer" className="py-24">
            <div className="container mx-auto px-6">
                <div className="gradient-border max-w-4xl mx-auto">
                    <div className="bg-[#161625] p-8 md:p-12 rounded-2xl text-center relative z-10">
                        <h2 className="text-3xl md:text-4xl font-extrabold uppercase font-montserrat text-gradient-primary">
                            ƯU ĐÃI ĐỘC QUYỀN 70%
                        </h2>
                        <p className="text-lg text-white mb-6 mt-2">
                            CHỈ DÀNH CHO 50 NGƯỜI ĐĂNG KÝ SỚM NHẤT HÔM NAY
                        </p>

                        <div className="mb-8">
                            <span className="text-lg text-gray-300">Ưu đãi kết thúc sau:</span>
                            <CountdownTimer targetDate={countdownDate} />
                        </div>
                        
                        <div className="my-8">
                            <p className="text-gray-400 text-xl">Học phí gốc: <span className="line-through">10.000.000 VNĐ</span></p>
                            <p className="text-white text-2xl mt-2">Đầu tư chỉ:</p>
                            <p className="font-black text-4xl sm:text-7xl md:text-8xl font-montserrat my-2 text-gradient-cta">
                                3.000.000<span className="text-xl sm:text-5xl align-top">VNĐ</span>
                            </p>
                        </div>
                        
                        <a 
                            href="https://zalo.me/0399937887"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="cta-button inline-block text-2xl py-5 px-16 rounded-lg shadow-lg"
                        >
                            GIỮ SUẤT ƯU ĐÃI CỦA TÔI NGAY!
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default OfferSection;