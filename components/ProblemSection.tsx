
import React from 'react';

const HourglassIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 21a1 1 0 01-1-1V4a1 1 0 011-1h14a1 1 0 011 1v16a1 1 0 01-1 1H5zM5 4h14M5 21h14" transform="scale(0.8) translate(2.5, 2.5)"/>
    </svg>
);

const WalletIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
);

const QuestionIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const ProblemCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-[#161625] p-8 rounded-xl border border-gray-800 transition-all duration-300 hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-500/10">
        {icon}
        <h3 className="font-montserrat text-2xl font-bold text-center text-white mb-3">{title}</h3>
        <p className="text-gray-400 text-center">{children}</p>
    </div>
);


const ProblemSection: React.FC = () => {
    return (
        <section className="py-24 bg-[#0A0A1A]">
            <div className="container mx-auto px-6">
                <h2 className="text-4xl md:text-5xl font-extrabold text-center uppercase font-montserrat mb-16 text-white">
                    BẠN CÓ ĐANG <span className="text-gradient-primary">'ĐỐT TIỀN'</span> VÀ THỜI GIAN VÔ ÍCH?
                </h2>
                <div className="grid md:grid-cols-3 gap-8">
                    <ProblemCard icon={<HourglassIcon />} title="Mất Thời Gian">
                        Chờ đợi hàng tuần để có một trang landing page và chỉnh sửa không hồi kết.
                    </ProblemCard>
                    <ProblemCard icon={<WalletIcon />} title="Tốn Kém Chi Phí">
                        Chi hàng chục triệu đồng thuê dịch vụ nhưng hiệu quả không như ý.
                    </ProblemCard>
                    <ProblemCard icon={<QuestionIcon />} title="Thiếu Kỹ Năng">
                        Muốn tự làm nhưng không biết bắt đầu từ đâu, cảm thấy bế tắc về công nghệ.
                    </ProblemCard>
                </div>
            </div>
        </section>
    );
};

export default ProblemSection;