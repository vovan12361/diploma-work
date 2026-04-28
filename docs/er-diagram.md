# ER-ДИАГРАММА БАЗЫ ДАННЫХ АКСЕЛЕРАТОРА

## Схема данных (Mermaid ERD)

```mermaid
erDiagram
    %% ========================================
    %% CORE USER SYSTEM
    %% ========================================
    USER {
        uuid id PK
        string email UK "UNIQUE, INDEXED"
        string hashed_password
        boolean is_active
        boolean is_superuser
        userrole role "student | company | mentor"
        string full_name "NULLABLE"
        datetime created_at
    }

    ITEM {
        uuid id PK
        string title
        string description "NULLABLE"
        uuid owner_id FK "CASCADE DELETE, INDEXED"
        datetime created_at
    }

    %% ========================================
    %% CHAT SYSTEM
    %% ========================================
    CHAT_CONVERSATION {
        uuid id PK
        string direct_key UK "UNIQUE, INDEXED (uuid:uuid)"
        uuid participant_a_id FK "CASCADE DELETE, INDEXED"
        uuid participant_b_id FK "CASCADE DELETE, INDEXED"
        datetime created_at
    }

    CHAT_MESSAGE {
        uuid id PK
        uuid conversation_id FK "CASCADE DELETE, INDEXED"
        uuid sender_id FK "CASCADE DELETE, INDEXED"
        string content "MAX 4000"
        datetime created_at
    }

    %% ========================================
    %% ACCELERATOR DOMAIN
    %% ========================================
    PROJECT {
        uuid id PK
        string name
        string description "NULLABLE, MAX 2000"
        projecttype type "startup | outsource"
        projectstatus status "draft | pending | approved | rejected | active | paused | completed | archived | cancelled"
        string budget "NULLABLE"
        datetime deadline "NULLABLE"
        json tech_stack "NULLABLE, array of strings"
        int progress "0-100"
        uuid owner_id FK "CASCADE DELETE, INDEXED"
        datetime created_at
        datetime updated_at
    }

    TEAM {
        uuid id PK
        string name
        string description "NULLABLE, MAX 1000"
        uuid project_id FK "CASCADE DELETE, INDEXED"
        datetime created_at
    }

    TEAM_MEMBER {
        uuid id PK
        uuid team_id FK "CASCADE DELETE, INDEXED"
        uuid user_id FK "CASCADE DELETE, INDEXED"
        teamrole role "founder | co_founder | member | part_time | advisor | mentor"
        datetime joined_at
    }

    APPLICATION {
        uuid id PK
        uuid user_id FK "CASCADE DELETE, INDEXED"
        uuid project_id FK "CASCADE DELETE, INDEXED"
        applicationstatus status "pending | accepted | rejected"
        string message "NULLABLE, MAX 2000"
        datetime created_at
        datetime updated_at
    }

    TASK {
        uuid id PK
        uuid project_id FK "CASCADE DELETE, INDEXED"
        string title
        string description "NULLABLE, MAX 2000"
        taskstatus status "backlog | in_progress | review | done"
        priority priority "low | medium | high"
        uuid assignee_id FK "SET NULL, INDEXED, NULLABLE"
        json labels "NULLABLE, array of strings"
        datetime created_at
        datetime updated_at
    }

    MILESTONE {
        uuid id PK
        uuid project_id FK "CASCADE DELETE, INDEXED"
        string title
        string description "NULLABLE, MAX 2000"
        milestonestatus status "todo | in_progress | done"
        datetime due_date "NULLABLE"
        datetime created_at
        datetime updated_at
    }

    ORGANIZATION {
        uuid id PK
        string name
        string industry "NULLABLE"
        string location "NULLABLE"
        string size "NULLABLE"
        string description "NULLABLE, MAX 2000"
        boolean verified
        uuid owner_id FK "CASCADE DELETE, INDEXED"
        datetime created_at
        datetime updated_at
    }

    NOTIFICATION {
        uuid id PK
        uuid user_id FK "CASCADE DELETE, INDEXED"
        notificationtype type "project_update | team_invite | application_status | task_assigned | milestone_complete | system"
        string title
        string message "MAX 2000"
        boolean read
        datetime created_at
    }

    %% ========================================
    %% RELATIONSHIPS
    %% ========================================
    
    %% User relationships
    USER ||--o{ ITEM : owns
    USER ||--o{ CHAT_CONVERSATION : "participates (a)"
    USER ||--o{ CHAT_CONVERSATION : "participates (b)"
    USER ||--o{ CHAT_MESSAGE : sends
    USER ||--o{ PROJECT : owns
    USER ||--o{ TEAM_MEMBER : "belongs to"
    USER ||--o{ APPLICATION : submits
    USER ||--o{ TASK : "assigned to"
    USER ||--o{ ORGANIZATION : owns
    USER ||--o{ NOTIFICATION : receives

    %% Chat relationships
    CHAT_CONVERSATION ||--o{ CHAT_MESSAGE : contains

    %% Project relationships
    PROJECT ||--o{ TEAM : has
    PROJECT ||--o{ APPLICATION : "receives applications"
    PROJECT ||--o{ TASK : contains
    PROJECT ||--o{ MILESTONE : has

    %% Team relationships
    TEAM ||--o{ TEAM_MEMBER : has
```

## Легенда

### Типы связей:
- `||--o{` : один-ко-многим (1:N)
- `||--||` : один-к-одному (1:1)
- `}o--o{` : многие-ко-многим (N:M) через промежуточную таблицу

### Индексы:
- `PK` : Primary Key
- `FK` : Foreign Key
- `UK` : Unique Key
- `INDEXED` : Индексированное поле

### Каскадные операции:
- `CASCADE DELETE` : При удалении родителя удаляются все дети
- `SET NULL` : При удалении родителя FK устанавливается в NULL

---

## Статистика

### Таблицы:
- **Всего**: 14 таблиц
- **Системные**: 4 (User, Item, ChatConversation, ChatMessage)
- **Доменные**: 10 (Project, Team, TeamMember, Application, Task, Milestone, Organization, Notification)

### Enum типы:
- **UserRole**: student, company, mentor
- **ProjectType**: startup, outsource
- **ProjectStatus**: draft, pending, approved, rejected, active, paused, completed, archived, cancelled (9 статусов)
- **TeamRole**: founder, co_founder, member, part_time, advisor, mentor (6 ролей)
- **ApplicationStatus**: pending, accepted, rejected
- **TaskStatus**: backlog, in_progress, review, done
- **Priority**: low, medium, high
- **MilestoneStatus**: todo, in_progress, done
- **NotificationType**: project_update, team_invite, application_status, task_assigned, milestone_complete, system (6 типов)

### Связи:
- **User → ***: 9 связей (центральная сущность)
- **Project → ***: 4 связи (основная доменная сущность)
- **Team → TeamMember**: 1:N
- **Project ↔ Team ↔ TeamMember ↔ User**: многоуровневая иерархия команд

---

## Ключевые паттерны

### 1. Cascading Deletes
Все связи используют CASCADE DELETE для автоматической очистки связанных данных:
- При удалении User удаляются все его Projects, Applications, Tasks, Organizations, Notifications
- При удалении Project удаляются все Teams, Applications, Tasks, Milestones
- При удалении Team удаляются все TeamMembers

### 2. Soft Delete альтернатива
Проект использует статусы вместо soft delete:
- **ProjectStatus**: archived, cancelled (вместо is_deleted)
- **ApplicationStatus**: rejected (вместо is_deleted)

### 3. JSON Fields
Используются для гибких коллекций:
- `Project.tech_stack`: массив технологий (["React", "Python", "Docker"])
- `Task.labels`: массив меток (["bug", "urgent", "frontend"])

### 4. Timestamps
Все основные таблицы имеют timestamps:
- `created_at`: дата создания (автоматически)
- `updated_at`: дата обновления (автоматически, где применимо)

---

## Версия
- **Дата**: 2026-04-02
- **Миграция**: `d5bf9e4f1f51_add_accelerator_domain_models.py`
- **Версия схемы**: 1.0.0
