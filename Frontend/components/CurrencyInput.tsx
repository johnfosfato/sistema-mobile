
import React, { useState, useEffect } from 'react';

interface CurrencyInputProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  placeholder?: string;
  className?: string;
  id?: string;
}

const CurrencyInput: React.FC<CurrencyInputProps> = ({ value, onChange, label, placeholder, className, id }) => {
  const formatValue = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(val);
  };

  const [displayValue, setDisplayValue] = useState(formatValue(value));

  useEffect(() => {
    setDisplayValue(formatValue(value));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    const numericValue = parseInt(rawValue || '0', 10) / 100;
    onChange(numericValue);
  };

  return (
    <div className={className}>
      {label && <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-1 transition-colors">{label}</label>}
      <div className="relative">
        <input
          type="text"
          id={id}
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
          className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition-all"
        />
      </div>
    </div>
  );
};

export default CurrencyInput;
