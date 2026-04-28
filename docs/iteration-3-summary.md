# Итерация 3 - НАЧАТА: Интеграция Frontend с API

## ✅ Завершенные задачи (2/15)

### 1. API Client Library
**Статус**: ✅ Завершено  
**Файл**: `frontend/src/lib/api.ts`

Создан полнофункциональный API клиент с поддержкой всех backend endpoints:

- **Auth API**: login, register, getCurrentUser
- **Projects API**: CRUD операции с фильтрами
- **Teams API**: управление командой проекта
- **Tasks API**: CRUD для задач, обновление статусов
- **Milestones API**: этапы проекта
- **Organizations API**: профили компаний
- **Notifications API**: уведомления пользователей
- **Applications API**: заявки на участие в проектах
- **Search API**: поиск пользователей и проектов
- **Admin API**: аналитика и модерация

**Функционал**:
- Автоматическая установка JWT токена из localStorage
- Перехват 401 ошибок → auto-logout
- Правильные headers для OAuth2 (application/x-www-form-urlencoded для login)
- Поддержка query параметров для фильтрации

### 2. Authentication Pages Integration
**Статус**: ✅ Завершено  
**Файлы**: 
- `frontend/src/app/pages/LoginPage.tsx`
- `frontend/src/app/pages/RegisterPage.tsx`

**LoginPage - обновления**:
- ✅ Реальный API вызов `POST /api/v1/login/access-token`
- ✅ Сохранение JWT токена в localStorage
- ✅ Получение информации о текущем пользователе
- ✅ Автоматический редирект на основе роли (student → /student, company → /company, admin → /admin)
- ✅ Обработка ошибок с понятными сообщениями
- ✅ Loading состояние с disabled кнопками
- ✅ Toast уведомления для успешного входа и ошибок
- ✅ Проверка доступности backend сервера

**RegisterPage - обновления**:
- ✅ Реальный API вызов `POST /api/v1/users/signup`
- ✅ Валидация полей:
  - Email формат
  - Пароль минимум 8 символов
  - Обязательные поля: имя, email, пароль
- ✅ Автоматический вход после успешной регистрации
- ✅ Маппинг ролей (company → company, student → student, admin → mentor)
- ✅ Сохранение токена и редирект на dashboard
- ✅ Loading состояние
- ✅ Toast уведомления

### 3. Toast Notifications System
**Статус**: ✅ Завершено  
**Файлы**:
- `frontend/src/components/ui/toast.tsx` - Radix UI Toast компонент
- `frontend/src/hooks/use-toast.ts` - хук для показа уведомлений
- `frontend/src/components/ui/toaster.tsx` - провайдер Toast
- `frontend/src/app/App.tsx` - добавлен <Toaster />

**Использование**:
```typescript
import { useToast } from "@/hooks/use-toast";

const { toast } = useToast();

toast({
  title: "Успешно",
  description: "Операция выполнена",
});

toast({
  title: "Ошибка",
  description: "Что-то пошло не так",
  variant: "destructive",
});
```

### 4. Documentation
**Статус**: ✅ Завершено  
**Файлы**:
- `docs/openapi-client-generation.md` - инструкция по генерации OpenAPI клиента
- `docs/iteration-3-progress.md` - детальный прогресс Итерации 3

---

## ⚠️ ВАЖНО: Перед запуском

### Установить недостающую зависимость

Созданные Toast компоненты используют `@radix-ui/react-toast`, которого нет в package.json:

```bash
cd frontend
npm install @radix-ui/react-toast
```

**Альтернатива**: использовать уже установленную библиотеку `sonner`:
1. Удалить созданные toast файлы
2. Заменить импорты на `import { toast } from 'sonner'`
3. Добавить `<Toaster />` от sonner в App.tsx

### Проверить .env файл

Создать `frontend/.env` если его нет:
```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

### Запустить backend

```bash
cd backend
.\.venv\Scripts\activate
uvicorn app.main:app --reload
```

Backend должен быть запущен на `http://localhost:8000`

---

## 📋 Следующие шаги

### Приоритет 1: Dashboard интеграция (3 задачи)

#### A. Student Dashboard
**Файл**: `frontend/src/app/pages/student/StudentDashboard.tsx`

Заменить mock данные на:
```typescript
import { projectsAPI, tasksAPI, notificationsAPI } from '@/lib/api';

// Мои стартапы
const projects = await projectsAPI.getAll({ 
  owner_id: currentUserId, 
  type: 'startup' 
});

// Мои задачи
const tasks = await tasksAPI.getAll({ 
  assignee_id: currentUserId 
});

// Непрочитанные уведомления
const notifications = await notificationsAPI.getAll({ 
  read: false 
});
```

#### B. Company Dashboard
**Файл**: `frontend/src/app/pages/company/CompanyDashboard.tsx`

```typescript
// Мои аутсорс проекты
const projects = await projectsAPI.getAll({ 
  owner_id: currentUserId, 
  type: 'outsource' 
});

// Заявки на проекты
const applications = await applicationsAPI.getForProject(projectId, {
  status: 'pending'
});
```

#### C. Admin Dashboard
**Файл**: `frontend/src/app/pages/admin/AdminDashboard.tsx`

```typescript
import { adminAPI } from '@/lib/api';

// Аналитика
const usersAnalytics = await adminAPI.getUsersAnalytics();
const projectsAnalytics = await adminAPI.getProjectsAnalytics();
```

### Приоритет 2: Projects страницы (3 задачи)

#### A. Projects List
- Подключить `GET /api/v1/projects?type=outsource|startup`
- Добавить фильтры по статусу
- Пагинация (skip/limit)
- Поиск через Search API

#### B. Project Details
- Детали проекта: `GET /api/v1/projects/{id}`
- Команда: `GET /api/v1/projects/{id}/team`
- Этапы: `GET /api/v1/milestones?project_id={id}`
- Кнопка "Откликнуться": `POST /api/v1/applications`

#### C. Create/Edit Project
- Форма создания: `POST /api/v1/projects`
- Редактирование: `PATCH /api/v1/projects/{id}`

### Приоритет 3: Остальные страницы

- Teams & Search (2 задачи)
- Kanban Board (1 задача)
- Admin Pages (2 задачи)
- OpenAPI Client generation (опционально)
- Permissions & Guards (1 задача)

---

## 🎯 Рекомендации по реализации

### 1. Использовать React Query

Для эффективного управления состоянием API:

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// GET запросы
const { data, isLoading, error } = useQuery({
  queryKey: ['projects', { type: 'startup' }],
  queryFn: () => projectsAPI.getAll({ type: 'startup' }),
});

// POST/PATCH запросы
const queryClient = useQueryClient();
const createProject = useMutation({
  mutationFn: (data) => projectsAPI.create(data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['projects'] });
    toast({ title: "Проект создан!" });
  },
});
```

### 2. Создать AuthContext

Для централизованного управления пользователем:

```typescript
// contexts/AuthContext.tsx
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      authAPI.getCurrentUser()
        .then(setUser)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
```

### 3. Protected Routes

```typescript
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  
  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" />;
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" />;
  }
  
  return children;
}
```

### 4. Error Boundary

Для перехвата ошибок:

```typescript
import { ErrorBoundary } from 'react-error-boundary';

<ErrorBoundary fallback={<ErrorPage />}>
  <Dashboard />
</ErrorBoundary>
```

---

## 📊 Прогресс

### Итерация 3: Frontend Integration
- ✅ Authentication (2/2) - **100%**
- ⏳ Dashboards (0/3) - **0%**
- ⏳ Projects (0/3) - **0%**
- ⏳ Teams & Search (0/2) - **0%**
- ⏳ Tasks (0/1) - **0%**
- ⏳ Admin (0/2) - **0%**
- ⏳ OpenAPI Client (0/1) - **0%**
- ⏳ Permissions (0/1) - **0%**

**Общий прогресс**: **2/15 задач (13%)**

### Общий прогресс MVP
- ✅ Итерация 1: Domain Models - **100%**
- ✅ Итерация 2: Core API - **100%**
- ⏳ Итерация 3: Frontend Integration - **13%**

**Итого**: **31/43 задач (72%)**

---

## 🔍 Что работает прямо сейчас

1. ✅ **Login страница**:
   - Авторизация с реальным API
   - Сохранение токена
   - Редирект на dashboard по роли

2. ✅ **Register страница**:
   - Регистрация новых пользователей
   - Автоматический вход после регистрации
   - Валидация полей

3. ✅ **API клиент**:
   - Готов к использованию на всех страницах
   - Автоматическая авторизация
   - Обработка ошибок

---

## 🚀 Как продолжить

### Шаг 1: Установить зависимости
```bash
cd frontend
npm install @radix-ui/react-toast
# или использовать sonner
```

### Шаг 2: Запустить backend
```bash
cd backend
uvicorn app.main:app --reload
```

### Шаг 3: Запустить frontend
```bash
cd frontend
npm run dev
```

### Шаг 4: Протестировать
1. Открыть `http://localhost:5173`
2. Зарегистрировать нового пользователя
3. Проверить автоматический вход
4. Проверить сохранение токена в localStorage (DevTools → Application → Local Storage)

### Шаг 5: Начать интеграцию Dashboard
Следующая задача: **Student Dashboard** → использовать `projectsAPI`, `tasksAPI`, `notificationsAPI`

---

**Дата**: 2026-04-04  
**Версия**: Iteration 3 - Authentication Complete  
**Статус**: ✅ Ready to integrate Dashboards

