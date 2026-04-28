# Система тем StartupTeam Platform

## Обзор

Платформа поддерживает две цветовые темы: **светлую** (Light) и **темную** (Dark). Пользователи могут переключаться между ними в любой момент через интерфейс.

## Архитектура

### 1. ThemeContext

Центральная система управления темами реализована через React Context API:

```typescript
// /src/app/contexts/ThemeContext.tsx
- Хранение текущей темы в state
- Автоматическое определение системных предпочтений при первой загрузке
- Сохранение выбора в localStorage
- Применение темы через className на documentElement
```

### 2. Использование в компонентах

#### Базовый пример:

```typescript
import { useTheme } from "../contexts/ThemeContext";

function MyComponent() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className={isDark ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900"}>
      Content
    </div>
  );
}
```

#### С утилитами:

```typescript
import { useTheme } from "../contexts/ThemeContext";
import { themeClasses } from "../utils/themeClasses";

function MyComponent() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className={themeClasses.bg.primary(isDark)}>
      <h1 className={themeClasses.text.primary(isDark)}>Заголовок</h1>
      <p className={themeClasses.text.secondary(isDark)}>Текст</p>
    </div>
  );
}
```

## Цветовая палитра

### Светлая тема (Light)
```css
Фон: bg-slate-50, bg-white
Текст: text-slate-900, text-slate-600, text-slate-500
Границы: border-slate-200
Hover: hover:bg-slate-100
Акцент: bg-indigo-50, text-indigo-700
```

### Темная тема (Dark)
```css
Фон: bg-slate-950, bg-slate-900
Текст: text-slate-100, text-slate-400, text-slate-500
Границы: border-slate-800
Hover: hover:bg-slate-800
Акцент: bg-slate-800, text-indigo-400
```

## Компоненты с поддержкой темы

### ✅ Реализовано

1. **Layout** - основной каркас приложения
   - Хедер с переключателем темы
   - Сайдбар навигации
   - Адаптивные цвета для всех ролей

2. **MessagesPage** - чат-интерфейс
   - Список диалогов
   - Область сообщений
   - Поле ввода

3. **ClientDashboard** - панель заказчика
   - Статистические карточки
   - Списки проектов
   - QuickActions виджеты

4. **DeveloperSettings** - настройки разработчика
   - Изначально темная тема
   - Технический интерфейс

5. **ClientSettings** - настройки заказчика
   - User-friendly светлый интерфейс
   - Адаптируется под выбранную тему

### ⏳ Требуют обновления

Следующие страницы используют жестко заданные цвета и требуют рефакторинга:

1. **LandingPage**
2. **LoginPage** / **RegisterPage**
3. **ClientProjects**
4. **ClientFindDevelopers**
5. **DeveloperDashboard**
6. **DeveloperProjects**
7. **DeveloperIntegrations**
8. **AdminDashboard**
9. **AdminUsers**
10. **AdminProjects**
11. **AdminAnalytics**
12. **TeamWorkspace**
13. **DeveloperProfile**

## Рекомендации по разработке

### 1. Всегда используйте useTheme

```typescript
// ❌ Плохо - жестко заданные цвета
<div className="bg-white text-black">

// ✅ Хорошо - адаптивные цвета
const { theme } = useTheme();
const isDark = theme === "dark";
<div className={isDark ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900"}>
```

### 2. Используйте утилитарные функции

```typescript
import { themeClasses } from "../utils/themeClasses";

// Проще читать и поддерживать
<Card className={themeClasses.card.base(isDark)}>
```

### 3. Тестируйте обе темы

Всегда проверяйте компоненты в обеих темах:
- Контрастность текста
- Читаемость
- Визуальная иерархия
- Состояния hover/active

### 4. UI Kit компоненты

Компоненты из `/components/ui` автоматически адаптируются благодаря CSS переменным из `theme.css`:

```typescript
// Эти компоненты уже поддерживают темы
<Button>
<Card>
<Input>
<Badge>
<Tabs>
```

## Переключатель темы

### Расположение
- Хедер приложения (правый верхний угол)
- Доступен на всех страницах с Layout
- Иконка: Солнце (светлая тема) / Луна (темная тема)

### Поведение
1. Клик → переключение темы
2. Сохранение в localStorage
3. Мгновенное применение без перезагрузки
4. Сохраняется между сессиями

## Best Practices

### 1. Контрастность

Минимальные требования WCAG 2.1 AA:
- Обычный текст: 4.5:1
- Крупный текст: 3:1
- UI компоненты: 3:1

### 2. Консистентность

Используйте единую палитру:
- Slate (900-50) для основных цветов
- Indigo для акцентов
- Семантические цвета (green - success, red - error, etc.)

### 3. Анимации

```typescript
// Плавный переход между темами
className="transition-colors duration-200"
```

### 4. Изображения и иконки

```typescript
// Адаптируйте цвет иконок
<Icon className={isDark ? "text-slate-400" : "text-slate-600"} />
```

## Известные проблемы

1. **Recharts графики** - требуют ручной настройки цветов для темной темы
2. **Badge компоненты** - не все варианты адаптированы
3. **Dropdown меню** - частичная поддержка темной темы

## Roadmap

### Q2 2026
- [ ] Поддержка темы во всех страницах
- [ ] Система токенов для цветов
- [ ] Автоматическое переключение по времени суток
- [ ] Дополнительные темы (High Contrast, Sepia)

### Q3 2026
- [ ] Персонализация цветов
- [ ] Экспорт/импорт тем
- [ ] Theme Builder для кастомизации

## Поддержка

Вопросы и предложения:
- GitHub Issues: [link]
- Email: dev@startupteam.ru
- Slack: #theme-system
