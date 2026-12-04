import { forwardRef } from 'react';
import { clsx } from 'clsx';

const FormField = forwardRef(({ label, error, type = 'text', className, options, ...props }, ref) => {
  const baseInputStyles = "w-full rounded-lg border border-default bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-slate/70 focus:outline-none focus:ring-2 focus:ring-sage/40 focus:border-sage transition-all disabled:bg-surface-hover disabled:cursor-not-allowed";
  
  return (
    <div className={clsx("flex flex-col gap-1.5", className)}>
      {label && <label className="text-sm font-medium text-ink">{label}</label>}
      
      {type === 'select' ? (
        <select ref={ref} className={baseInputStyles} {...props}>
          {options?.map(opt => (
            <option key={opt.value} value={opt.value} className="bg-surface text-ink">
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea ref={ref} className={clsx(baseInputStyles, "min-h-[100px] resize-y")} {...props} />
      ) : (
        <input ref={ref} type={type} className={baseInputStyles} {...props} />
      )}
      
      {error && <span className="text-xs text-rose mt-1">{error}</span>}
    </div>
  );
});

FormField.displayName = 'FormField';
export default FormField;
