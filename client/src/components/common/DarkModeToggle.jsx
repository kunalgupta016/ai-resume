import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function DarkModeToggle() {
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <button
      onClick={toggleDarkMode}
      className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 text-[#57534E] dark:text-surface-300 hover:text-[#1C1917] dark:hover:text-white transition-colors"
      aria-label="Toggle theme"
      title={darkMode ? 'Switch to Paper Light' : 'Switch to Charcoal Dark'}
    >
      {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}
