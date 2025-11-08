// import React, { useState } from "react";

// type DropdownProps = {
//   options: string[];
// };

// const Dropdown: React.FC<DropdownProps> = ({ options }) => {
//   const [selected, setSelected] = useState(options[0]);
//   return (
//     <select
//       className="dropdown"
//       value={selected}
//       onChange={(e) => setSelected(e.target.value)}
//     >
//       {options.map((opt) => (
//         <option value={opt} key={opt}>
//           {opt}
//         </option>
//       ))}
//     </select>
//   );
// };

// export default Dropdown;

import React, { useState, useRef, useEffect } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

type DropdownProps = {
  options: string[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

const Dropdown: React.FC<DropdownProps> = ({ 
  options, 
  value, 
  onChange, 
  placeholder = "Select an option",
  disabled = false 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState(value || options[0] || "");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option: string) => {
    setSelected(option);
    onChange?.(option);
    setIsOpen(false);
  };

  const displayValue = selected || placeholder;

  return (
    <div className={`dropdown-container ${disabled ? 'dropdown-disabled' : ''}`} ref={dropdownRef}>
      <button
        className="dropdown-trigger"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        type="button"
      >
        <span className="dropdown-selected">{displayValue}</span>
        {disabled ? null : isOpen ? <FaChevronUp /> : <FaChevronDown />}
      </button>
      
      {isOpen && (
        <div className="dropdown-menu">
          {options.map((option) => (
            <button
              key={option}
              className={`dropdown-option ${option === selected ? 'dropdown-option-selected' : ''}`}
              onClick={() => handleSelect(option)}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dropdown;