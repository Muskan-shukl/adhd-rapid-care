import React from 'react';
import { useNavigate } from 'react-router-dom';

const PaymentCards = () => {
  const navigate = useNavigate();

  const handlePayment = (type) => {
    // Here you would typically integrate with your payment system
    // For now, we'll just navigate to a payment page
    navigate('/payment', { state: { paymentType: type } });
  };

  return (
    <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
      {/* Weekly Payment Card */}
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border-2 border-white/20">
        <div className="text-center">
          <h3 className="text-4xl font-bold text-white mb-3">$20/week</h3>
          <p className="text-white/90 text-lg mb-8">Flexible weekly payment</p>
          <button
            onClick={() => handlePayment('weekly')}
            className="w-full bg-white text-[#22c55e] hover:bg-gray-100 font-semibold py-3 px-6 rounded-full text-lg transition-colors"
          >
            Pay Weekly – Start Now
          </button>
        </div>
      </div>

      {/* Monthly Payment Card */}
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border-2 border-white/20 relative">
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-yellow-400 text-black px-4 py-1 rounded-full text-sm font-bold">
            BEST VALUE
          </span>
        </div>
        <div className="text-center">
          <h3 className="text-4xl font-bold text-white mb-3">$79/month</h3>
          <p className="text-white/90 text-lg mb-8">Single monthly payment</p>
          <button
            onClick={() => handlePayment('monthly')}
            className="w-full bg-white text-[#22c55e] hover:bg-gray-100 font-semibold py-3 px-6 rounded-full text-lg transition-colors"
          >
            Pay Monthly – Start Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentCards; 