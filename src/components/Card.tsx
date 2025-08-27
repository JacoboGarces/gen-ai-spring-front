import React from 'react';
import { CardProps } from '../types';

const Card: React.FC<CardProps> = ({
  children,
  title,
  className = ''
}) => {
  const cardClasses = `
    bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300
    border border-gray-100 overflow-hidden
    transform hover:-translate-y-1
    ${className}
  `.trim();

  return (
    <div className={cardClasses}>
      {title && (
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">
            {title}
          </h3>
        </div>
      )}
      
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

export default Card;