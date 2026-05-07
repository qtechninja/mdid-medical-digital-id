import { useState } from 'react';
import { X, Plus } from 'lucide-react';

export default function TagInput({ label, value = [], onChange, placeholder = 'Type and press Enter', error }) {
  const [inputValue, setInputValue] = useState('');

  const addTag = () => {
    const trimmed = inputValue.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setInputValue('');
  };

  const removeTag = (index) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      removeTag(value.length - 1);
    }
  };

  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      )}
      <div className={`min-h-[42px] w-full px-3 py-2 bg-white border rounded-lg transition-colors duration-150 focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500 ${
        error ? 'border-red-500' : 'border-gray-300'
      }`}>
        <div className="flex flex-wrap gap-1.5 items-center">
          {value.map((tag, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-50 text-primary-700 text-xs font-medium rounded-full"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(i)}
                className="hover:text-primary-900 transition-colors duration-150"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          <input
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={value.length === 0 ? placeholder : ''}
            className="flex-1 min-w-[120px] text-sm text-gray-900 placeholder:text-gray-400 outline-none bg-transparent py-0.5"
          />
        </div>
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      <p className="mt-1 text-xs text-gray-400">Press Enter to add each item</p>
    </div>
  );
}
