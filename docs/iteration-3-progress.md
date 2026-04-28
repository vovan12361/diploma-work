# Итерация 3: Frontend Integration - STARTED

## ✅ Завершено (Authentication)

### 1. API Client Library
- ✅ Создан `/frontend/src/lib/api.ts` - полный API клиент с:
  - Auth API (login, register, getCurrentUser)
  - Projects API (CRUD)
  - Teams API (add/remove members)
  - Tasks API (CRUD, Kanban updates)
  - Notifications API (get, mark as read)
  - Applications API (create, accept/reject)
  - Search API (users, projects)
  - Admin API (analytics, moderation)
  - Автоматическая установка JWT токена из localStorage
  - Обработка 401 ошибок (auto-logout)

### 2. Toast Notifications
- ✅ Создан `/frontend/src/components/ui/toast.tsx` - Radix UI Toast компонент
- ✅ Создан `/frontend/src/hooks/use-toast.ts` - хук для показа уведомлений
- ✅ Создан `/frontend/src/components/ui/toaster.tsx` - провайдер Toast
- ✅ Добавлен Toaster в App.tsx

### 3. Login Page Integration
- ✅ Обновлен `/frontend/src/app/pages/LoginPage.tsx`:
  - Реальный API вызов `POST /api/v1/login/access-token`
  - Сохранение JWT токена в localStorage
  - Получение информации о текущем пользователе
  - Автоматический редирект на основе роли (student/company/admin)
  - Обработка ошибок с понятными сообщениями
  - Loading состояние с disabled кнопками
  - Toast уведомления для успешного входа и ошибок

### 4. Register Page Integration
- ✅ Обновлен `/frontend/src/app/pages/RegisterPage.tsx`:
  - Реальный API вызов `POST /api/v1/users/signup`
  - Валидация полей (email, password min 8 chars)
  - Автоматический вход после успешной регистрации
  - Маппинг ролей (company → company, student → student, admin → mentor)
  - Сохранение токена и редирект
  - Loading состояние
  - Toast уведомления

### 5. Documentation
- ✅ Создан `/docs/openapi-client-generation.md` - инструкция по генерации OpenAPI клиента

---

## ⚠️ ВАЖНО: Установить недостающие зависимости

### Перед запуском необходимо установить:

```bash
cd frontend
npm install @radix-ui/react-toast
```

Или использовать существующую библиотеку `sonner` (уже установлена):
- Заменить все импорты toast на `import { toast } from 'sonner'`
- Удалить созданные toast компоненты и использовать sonner

---

## 📋 Следующие шаги

### А. Генерация OpenAPI клиента (опционально)
1. Запустить backend: `cd backend && uvicorn app.main:app --reload`
2. Скачать openapi.json: открыть `http://localhost:8000/api/v1/openapi.json` и сохранить
3. Сгенерировать клиент: `cd frontend && npm run generate-client`
4. (Опционально) Заменить `api.ts` на сгенерированные типы

### B. Подключить Dashboard страницы к API

#### B1. Student Dashboard (`/frontend/src/app/pages/student/StudentDashboard.tsx`)
- [ ] Заменить mock данные на реальные запросы:
  - `GET /api/v1/projects?owner_id={me}&type=startup` - мои стартапы
  - `GET /api/v1/tasks?assignee_id={me}` - мои задачи
  - `GET /api/v1/notifications?read=false` - непрочитанные уведомления
  - `GET /api/v1/applications?status=pending` - мои заявки
- [ ] Добавить состояния загрузки (loading, error)
- [ ] Использовать React Query для кэширования

#### B2. Company Dashboard (`/frontend/src/app/pages/company/CompanyDashboard.tsx`)
- [ ] Подключить к API:
  - `GET /api/v1/projects?owner_id={me}&type=outsource` - мои проекты
  - `GET /api/v1/applications/project/{id}?status=pending` - новые заявки
  - `GET /api/v1/projects/{id}/team` - команда
- [ ] Показать статистику проектов

#### B3. Admin Dashboard (`/frontend/src/app/pages/admin/AdminDashboard.tsx`)
- [ ] Подключить к API:
  - `GET /api/v1/admin/analytics/users` - статистика пользователей
  - `GET /api/v1/admin/analytics/projects` - статистика проектов
  - `GET /api/v1/projects?status=pending` - проекты на модерацию
- [ ] Добавить графики и карточки метрик

### C. Подключить Projects страницы

#### C1. Projects List (`ClientProjects.tsx` / `StudentProjects.tsx`)
- [ ] `GET /api/v1/projects?type=outsource|startup`
- [ ] Фильтры по статусу, технологиям
- [ ] Пагинация (skip/limit)
- [ ] Поиск через `GET /api/v1/search/projects`

#### C2. Project Details
- [ ] `GET /api/v1/projects/{id}` - детали проекта
- [ ] `GET /api/v1/projects/{id}/team` - команда
- [ ] `GET /api/v1/milestones?project_id={id}` - этапы
- [ ] Кнопка "Откликнуться" → `POST /api/v1/applications`

#### C3. Create/Edit Project
- [ ] `POST /api/v1/projects` - создание
- [ ] `PATCH /api/v1/projects/{id}` - редактирование
- [ ] Загрузка tech_stack, labels

### D. Teams & Search

#### D1. Team Search (`ClientFindDevelopers.tsx`)
- [ ] `GET /api/v1/search/users?role=student&keyword={query}`
- [ ] Фильтры по навыкам
- [ ] Отправка приглашения в команду

#### D2. User Profiles
- [ ] `GET /api/v1/users/{id}` - профиль пользователя
- [ ] `GET /api/v1/organizations/{id}` - профиль компании
- [ ] Показать проекты пользователя

### E. Kanban Board (`DeveloperProjects.tsx`)
- [ ] `GET /api/v1/tasks?project_id={id}` - задачи проекта
- [ ] `PATCH /api/v1/tasks/{id}` - обновление статуса при drag-and-drop
- [ ] Группировка по статусам (todo, in_progress, review, done)
- [ ] Фильтр по assignee

### F. Admin Pages

#### F1. AdminUsers
- [ ] `GET /api/v1/users` - список пользователей
- [ ] `PATCH /api/v1/admin/users/{id}/ban?banned=true` - блокировка

#### F2. AdminProjects
- [ ] `GET /api/v1/projects?status=pending` - проекты на модерацию
- [ ] `PATCH /api/v1/admin/projects/{id}/moderate?status=approved|rejected`

### G. Permissions & Auth Guards
- [ ] Декодировать JWT (установить `jwt-decode`)
- [ ] Создать AuthContext для текущего пользователя
- [ ] Создать ProtectedRoute компонент
- [ ] Скрывать UI элементы на основе роли:
  - Admin видит кнопки модерации
  - Owner видит кнопки редактирования своих проектов
  - Mentor видит модерацию проектов с собой в команде

---

## 🔧 Техническая информация

### API Base URL
- Локально: `http://localhost:8000/api/v1`
- Можно изменить в переменной окружения `VITE_API_BASE_URL`

### Формат аутентификации
- Заголовок: `Authorization: Bearer {access_token}`
- Токен хранится в: `localStorage.getItem('access_token')`
- Пользователь в: `localStorage.getItem('user')` (JSON)

### Обработка ошибок
- 401 → auto-logout и редирект на `/login`
- 400, 422 → показать ошибку валидации
- 403 → показать "Нет доступа"
- 500 → показать "Ошибка сервера"

### React Query (рекомендуется)
Для эффективного управления состоянием API использовать:
```typescript
import { useQuery, useMutation } from '@tanstack/react-query';

// Пример для проектов
const { data: projects, isLoading } = useQuery({
  queryKey: ['projects', { type: 'startup' }],
  queryFn: () => projectsAPI.getAll({ type: 'startup' }),
});

// Пример для создания проекта
const createProject = useMutation({
  mutationFn: (data) => projectsAPI.create(data),
  onSuccess: () => {
    queryClient.invalidateQueries(['projects']);
    toast({ title: "Проект создан!" });
  },
});
```

---

## 📊 Прогресс Итерации 3

- ✅ **Authentication** (2/2) - 100%
  - ✅ Login интеграция
  - ✅ Register интеграция
- ⏳ **Dashboards** (0/3) - 0%
  - [ ] Student Dashboard
  - [ ] Company Dashboard
  - [ ] Admin Dashboard
- ⏳ **Projects** (0/3) - 0%
- ⏳ **Teams & Search** (0/2) - 0%
- ⏳ **Tasks** (0/1) - 0%
- ⏳ **Admin** (0/2) - 0%
- ⏳ **OpenAPI Client** (0/1) - 0%
- ⏳ **Permissions** (0/1) - 0%

**Общий прогресс Итерации 3**: 2/15 задач (13%)

---

Дата создания: 2026-04-04  
Следующий шаг: Установить @radix-ui/react-toast или использовать sonner, затем подключить Dashboard страницы
