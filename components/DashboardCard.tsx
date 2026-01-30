
import React from 'react';

interface DashboardCardProps {
  onClick: () => void;
  title: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
  shadow: string;
  disabled?: boolean;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ onClick, title, description, icon, gradient, shadow, disabled }) => {
  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`group bg-white p-6 rounded-[35px] shadow-xl ${shadow} flex flex-col items-center text-center transition-all active:scale-95 border border-gray-50 hover:border-gray-200 ${disabled ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
    >
      <div className={`w-16 h-16 bg-gradient-to-br ${gradient} rounded-[22px] flex items-center justify-center text-white mb-4 shadow-lg group-hover:rotate-6 transition-transform`}>
        {icon}
      </div>
      <h3 className="font-black text-gray-800 text-lg">{title}</h3>
      <p className="text-[10px] text-gray-400 font-bold mt-1 leading-tight">{description}</p>
    </button>
  );
};

export default DashboardCard;
