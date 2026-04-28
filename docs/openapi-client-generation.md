# ГЕНЕРАЦИЯ OPENAPI КЛИЕНТА

## Шаги для генерации TypeScript клиента

### 1. Запустить backend сервер

```bash
cd backend
.\.venv\Scripts\activate
uvicorn app.main:app --reload
```

Сервер запустится на `http://localhost:8000`

### 2. Скачать OpenAPI спецификацию

Откройте в браузере: `http://localhost:8000/api/v1/openapi.json`

Сохраните файл как `frontend/openapi.json`

### 3. Сгенерировать TypeScript клиент

```bash
cd frontend
npm run generate-client
```

Это создаст файлы в `frontend/src/client/`:
- `sdk.gen.ts` - API сервисы
- `types.gen.ts` - TypeScript типы
- `schemas.gen.ts` - JSON схемы
- `axios.gen.ts` - Axios конфигурация

### 4. Проверить результат

Должна появиться папка `frontend/src/client` с сгенерированными файлами.

---

## Альтернативный способ (автоматический)

Если backend уже запущен, можно использовать curl:

```bash
# Из корневой папки проекта
curl http://localhost:8000/api/v1/openapi.json -o frontend/openapi.json
cd frontend
npm run generate-client
```

---

## Использование сгенерированного клиента

```typescript
import { LoginService, UsersService, ProjectsService } from '@/client/sdk.gen';
import type { Body_login_login_access_token, UserPublic, ProjectPublic } from '@/client/types.gen';

// Login
const loginData: Body_login_login_access_token = {
  username: 'user@example.com',
  password: 'password123'
};
const response = await LoginService.loginAccessToken({ requestBody: loginData });
const token = response.access_token;

// Get current user
const user = await UsersService.readUserMe();

// Get projects
const projects = await ProjectsService.readProjects({ 
  type: 'startup',
  status: 'active'
});
```

---

## Конфигурация axios

Установите базовый URL и токен в `src/main.tsx` или в отдельном файле конфигурации:

```typescript
import { OpenAPI } from '@/client/axios.gen';

// Установить базовый URL
OpenAPI.BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

// Установить токен из localStorage
const token = localStorage.getItem('access_token');
if (token) {
  OpenAPI.TOKEN = token;
}

// Или использовать interceptor
OpenAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## Обновление после изменений API

Каждый раз когда backend API изменяется:

1. Скачать новый `openapi.json`
2. Запустить `npm run generate-client`
3. Проверить типы в коде (TypeScript покажет ошибки если что-то изменилось)

---

Дата: 2026-04-04
Статус: Готово к генерации
