import { useTheme } from '../../context/ThemeContext';
import { SunIcon, MoonIcon } from './Icons';
import { clsx } from 'clsx';

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full text-slate hover:bg-surface-hover hover:text-ink transition-all duration-200"
      aria-label="Toggle theme"
    >
      <div className={clsx("transition-transform duration-300", isDark ? "rotate-180" : "rotate-0")}>
        {isDark ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
      </div>
    </button>
  );
}
