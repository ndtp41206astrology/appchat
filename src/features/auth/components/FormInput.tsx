import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type FormInputType = {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  errors?: string;
  prefix?: string;
  type?: string;
  disabled?: boolean;
};

const FormInput = ({
  label,
  name,
  value,
  placeholder,
  onChange,
  errors,
  prefix,
  type = "text",
  disabled = false,
}: FormInputType) => {
  const [showPassword, setShowPassword] = useState(false);

  const isPass = type === "password";

  const inputType = isPass ? (showPassword ? "text" : "password") : type;

  const togglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <label
        htmlFor={name}
        className="text-sm font-semibold text-[var(--text-h)]"
      >
        {label}
      </label>

      <div
        className={`flex min-h-[46px] items-center gap-2 rounded-lg border bg-[var(--bg)] px-3 transition-colors ${
          errors
            ? "border-red-500"
            : "border-[var(--border)] focus-within:border-[var(--accent)]"
        }`}
      >
        {prefix && (
          <span className="shrink-0 text-sm text-[var(--text)]">{prefix}</span>
        )}

        <input
          id={name}
          name={name}
          type={inputType}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 bg-transparent text-sm text-[var(--text-h)] outline-none placeholder:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-60"
        />

        {isPass && (
          <button
            type="button"
            disabled={disabled}
            onClick={togglePassword}
            className="shrink-0 text-[var(--text)] transition-colors hover:text-[var(--accent)]"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff size={19} strokeWidth={1.8} />
            ) : (
              <Eye size={19} strokeWidth={1.8} />
            )}
          </button>
        )}
      </div>

      {errors && <span className="text-xs text-red-500">{errors}</span>}
    </div>
  );
};

export default FormInput;
