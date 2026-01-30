
import React from 'react';
import { STATUS_LABELS } from '../constants';

interface StatusBadgeProps {
  status: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const config = STATUS_LABELS[status] || { label: status, color: 'bg-gray-100 text-gray-700' };
  
  return (
    <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black whitespace-nowrap ${config.color}`}>
      {config.label.includes(' ') ? config.label.split(' ')[1] : config.label}
    </span>
  );
};

export default StatusBadge;
