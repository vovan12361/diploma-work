/**
 * Утилиты для классов темной темы
 * Используются для консистентного применения стилей в зависимости от темы
 */

export const themeClasses = {
  // Фоны
  bg: {
    primary: (isDark: boolean) => isDark ? "bg-slate-950" : "bg-slate-50",
    secondary: (isDark: boolean) => isDark ? "bg-slate-900" : "bg-white",
    card: (isDark: boolean) => isDark ? "bg-slate-900" : "bg-white",
    hover: (isDark: boolean) => isDark ? "hover:bg-slate-800" : "hover:bg-slate-50",
  },
  
  // Текст
  text: {
    primary: (isDark: boolean) => isDark ? "text-slate-100" : "text-slate-900",
    secondary: (isDark: boolean) => isDark ? "text-slate-400" : "text-slate-600",
    muted: (isDark: boolean) => isDark ? "text-slate-500" : "text-slate-500",
  },
  
  // Границы
  border: {
    primary: (isDark: boolean) => isDark ? "border-slate-800" : "border-slate-200",
    hover: (isDark: boolean) => isDark ? "hover:border-slate-700" : "hover:border-slate-300",
  },
  
  // Карточки
  card: {
    base: (isDark: boolean) => `${isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`,
    hover: (isDark: boolean) => `${isDark ? "hover:bg-slate-800 hover:border-slate-700" : "hover:shadow-lg hover:border-indigo-200"}`,
  },
  
  // Инпуты
  input: {
    base: (isDark: boolean) => isDark ? "bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500" : "",
  },
};

// Хелпер для комбинирования классов с темой
export function cn(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
