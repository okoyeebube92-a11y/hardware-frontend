import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Reusable password input with show/hide toggle.
 * @param {string} value - Current value
 * @param {function} onChange - Change handler
 * @param {string} placeholder - Placeholder text
 * @param {string} className - CSS class for the input wrapper
 * @param {string} inputClassName - CSS class for the input
 * @param {boolean} required - Whether field is required
 * @param {string} id - Optional id for the input
 */
export default function PasswordInput({
    value,
    onChange,
    placeholder = '••••••••',
    className = '',
    inputClassName = '',
    required = false,
    id,
}) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className={`password-input-wrapper ${className}`}>
            <input
                id={id}
                type={showPassword ? 'text' : 'password'}
                className={inputClassName}
                required={required}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
            />
            <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((p) => !p)}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
        </div>
    );
}
