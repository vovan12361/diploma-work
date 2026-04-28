import uuid
from datetime import datetime, timezone
from enum import Enum

from pydantic import EmailStr
from sqlalchemy import JSON, Column, DateTime
from sqlalchemy import Enum as SAEnum
from sqlmodel import Field, Relationship, SQLModel


def get_datetime_utc() -> datetime:
    return datetime.now(timezone.utc)


class UserRole(str, Enum):
    STUDENT = "student"
    COMPANY = "company"
    MENTOR = "mentor"


class ProjectType(str, Enum):
    STARTUP = "startup"
    OUTSOURCE = "outsource"


class ProjectStatus(str, Enum):
    DRAFT = "draft"
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    ACTIVE = "active"
    PAUSED = "paused"
    COMPLETED = "completed"
    ARCHIVED = "archived"
    CANCELLED = "cancelled"


class TeamRole(str, Enum):
    FOUNDER = "founder"
    CO_FOUNDER = "co_founder"
    MEMBER = "member"
    PART_TIME = "part_time"
    ADVISOR = "advisor"
    MENTOR = "mentor"


class TeamInviteStatus(str, Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"


class ApplicationStatus(str, Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"


class TaskStatus(str, Enum):
    BACKLOG = "backlog"
    IN_PROGRESS = "in_progress"
    REVIEW = "review"
    DONE = "done"


class Priority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class MilestoneStatus(str, Enum):
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    DONE = "done"


class NotificationType(str, Enum):
    PROJECT_UPDATE = "project_update"
    TEAM_INVITE = "team_invite"
    APPLICATION_STATUS = "application_status"
    TASK_ASSIGNED = "task_assigned"
    MILESTONE_COMPLETE = "milestone_complete"
    SYSTEM = "system"


# Shared properties
class UserBase(SQLModel):
    email: EmailStr = Field(unique=True, index=True, max_length=255)
    is_active: bool = True
    is_superuser: bool = False
    role: UserRole = Field(
        default=UserRole.STUDENT,
        sa_type=SAEnum(
            UserRole,
            name="userrole",
            values_callable=lambda roles: [role.value for role in roles],
        ),
    )
    full_name: str | None = Field(default=None, max_length=255)
    first_name: str | None = Field(default=None, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)
    bio: str | None = Field(default=None, max_length=2000)
    location: str | None = Field(default=None, max_length=200)
    experience_years: int | None = Field(default=None, ge=0, le=60)
    phone: str | None = Field(default=None, max_length=50)
    github_url: str | None = Field(default=None, max_length=255)
    gitlab_url: str | None = Field(default=None, max_length=255)
    portfolio_url: str | None = Field(default=None, max_length=255)
    company_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on creation
class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)


class UserRegister(SQLModel):
    email: EmailStr = Field(max_length=255)
    password: str = Field(min_length=8, max_length=128)
    role: UserRole = Field(default=UserRole.STUDENT)
    full_name: str | None = Field(default=None, max_length=255)
    first_name: str | None = Field(default=None, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)
    bio: str | None = Field(default=None, max_length=2000)
    location: str | None = Field(default=None, max_length=200)
    experience_years: int | None = Field(default=None, ge=0, le=60)
    phone: str | None = Field(default=None, max_length=50)
    github_url: str | None = Field(default=None, max_length=255)
    gitlab_url: str | None = Field(default=None, max_length=255)
    portfolio_url: str | None = Field(default=None, max_length=255)
    company_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on update, all are optional
class UserUpdate(UserBase):
    email: EmailStr | None = Field(default=None, max_length=255)  # type: ignore
    password: str | None = Field(default=None, min_length=8, max_length=128)


class UserUpdateMe(SQLModel):
    full_name: str | None = Field(default=None, max_length=255)
    email: EmailStr | None = Field(default=None, max_length=255)
    first_name: str | None = Field(default=None, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)
    bio: str | None = Field(default=None, max_length=2000)
    location: str | None = Field(default=None, max_length=200)
    experience_years: int | None = Field(default=None, ge=0, le=60)
    phone: str | None = Field(default=None, max_length=50)
    github_url: str | None = Field(default=None, max_length=255)
    gitlab_url: str | None = Field(default=None, max_length=255)
    portfolio_url: str | None = Field(default=None, max_length=255)
    company_name: str | None = Field(default=None, max_length=255)


class UpdatePassword(SQLModel):
    current_password: str = Field(min_length=8, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


# Database model, database table inferred from class name
class User(UserBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    hashed_password: str
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    items: list["Item"] = Relationship(back_populates="owner", cascade_delete=True)


# Properties to return via API, id is always required
class UserPublic(UserBase):
    id: uuid.UUID
    created_at: datetime | None = None


class UsersPublic(SQLModel):
    data: list[UserPublic]
    count: int


# Shared properties
class ItemBase(SQLModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=255)


# Properties to receive on item creation
class ItemCreate(ItemBase):
    pass


# Properties to receive on item update
class ItemUpdate(ItemBase):
    title: str | None = Field(default=None, min_length=1, max_length=255)  # type: ignore


# Database model, database table inferred from class name
class Item(ItemBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    owner_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE"
    )
    owner: User | None = Relationship(back_populates="items")


# Properties to return via API, id is always required
class ItemPublic(ItemBase):
    id: uuid.UUID
    owner_id: uuid.UUID
    created_at: datetime | None = None


class ItemsPublic(SQLModel):
    data: list[ItemPublic]
    count: int


class ChatConversation(SQLModel, table=True):
    __tablename__ = "chat_conversation"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    direct_key: str = Field(unique=True, index=True, max_length=80)
    participant_a_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    participant_b_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )


class ChatMessageBase(SQLModel):
    content: str = Field(min_length=1, max_length=4000)


class ChatMessageCreate(ChatMessageBase):
    pass


class ChatMessage(ChatMessageBase, table=True):
    __tablename__ = "chat_message"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    conversation_id: uuid.UUID = Field(
        foreign_key="chat_conversation.id", nullable=False, ondelete="CASCADE", index=True
    )
    sender_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )


class ChatConversationCreate(SQLModel):
    participant_id: uuid.UUID


class ChatConversationPublic(SQLModel):
    id: uuid.UUID
    participant_id: uuid.UUID
    participant_name: str
    participant_role: UserRole
    created_at: datetime | None = None
    last_message_preview: str | None = None
    last_message_at: datetime | None = None


class ChatConversationsPublic(SQLModel):
    data: list[ChatConversationPublic]
    count: int


class ChatMessagePublic(ChatMessageBase):
    id: uuid.UUID
    conversation_id: uuid.UUID
    sender_id: uuid.UUID
    sender_name: str
    created_at: datetime | None = None


class ChatMessagesPublic(SQLModel):
    data: list[ChatMessagePublic]
    count: int


class ChatSafetyInfo(SQLModel):
    show_general_warning: bool = True
    show_first_days_warning: bool
    first_days_window_days: int = 3
    conversation_started_at: datetime
    days_since_start: int
    general_warning_text: str
    first_days_warning_text: str | None = None


# Generic message
class Message(SQLModel):
    message: str


# JSON payload containing access token
class Token(SQLModel):
    access_token: str
    token_type: str = "bearer"


# Contents of JWT token
class TokenPayload(SQLModel):
    sub: str | None = None


class NewPassword(SQLModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)


# ============================================================================
# ACCELERATOR DOMAIN MODELS
# ============================================================================


# Project Models
class ProjectBase(SQLModel):
    name: str = Field(min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=2000)
    type: ProjectType = Field(
        sa_type=SAEnum(
            ProjectType,
            name="projecttype",
            values_callable=lambda types: [t.value for t in types],
        ),
    )
    status: ProjectStatus = Field(
        default=ProjectStatus.DRAFT,
        sa_type=SAEnum(
            ProjectStatus,
            name="projectstatus",
            values_callable=lambda statuses: [s.value for s in statuses],
        ),
    )
    budget: str | None = Field(default=None, max_length=50)
    deadline: datetime | None = None
    tech_stack: list[str] | None = None
    progress: int = Field(default=0, ge=0, le=100)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(SQLModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=2000)
    type: ProjectType | None = None
    status: ProjectStatus | None = None
    budget: str | None = Field(default=None, max_length=50)
    deadline: datetime | None = None
    tech_stack: list[str] | None = None
    progress: int | None = Field(default=None, ge=0, le=100)


class Project(ProjectBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    owner_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    tech_stack: list[str] | None = Field(default=None, sa_column=Column(JSON))
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    updated_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    owner: User | None = Relationship()
    teams: list["Team"] = Relationship(back_populates="project", cascade_delete=True)
    applications: list["Application"] = Relationship(
        back_populates="project", cascade_delete=True
    )
    tasks: list["Task"] = Relationship(back_populates="project", cascade_delete=True)
    milestones: list["Milestone"] = Relationship(
        back_populates="project", cascade_delete=True
    )


class ProjectPublic(ProjectBase):
    id: uuid.UUID
    owner_id: uuid.UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None


class ProjectsPublic(SQLModel):
    data: list[ProjectPublic]
    count: int


# Team Models
class TeamBase(SQLModel):
    name: str = Field(min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=1000)


class TeamCreate(TeamBase):
    project_id: uuid.UUID


class Team(TeamBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    project_id: uuid.UUID = Field(
        foreign_key="project.id", nullable=False, ondelete="CASCADE", index=True
    )
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    project: Project | None = Relationship(back_populates="teams")
    members: list["TeamMember"] = Relationship(
        back_populates="team", cascade_delete=True
    )


class TeamMemberBase(SQLModel):
    role: TeamRole = Field(
        sa_type=SAEnum(
            TeamRole,
            name="teamrole",
            values_callable=lambda roles: [r.value for r in roles],
        ),
    )


class TeamMemberCreate(TeamMemberBase):
    user_id: uuid.UUID
    team_id: uuid.UUID


class TeamMember(TeamMemberBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    team_id: uuid.UUID = Field(
        foreign_key="team.id", nullable=False, ondelete="CASCADE", index=True
    )
    user_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    joined_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    team: Team | None = Relationship(back_populates="members")
    user: User | None = Relationship()


class TeamMemberPublic(TeamMemberBase):
    id: uuid.UUID
    user_id: uuid.UUID
    team_id: uuid.UUID
    joined_at: datetime | None = None
    full_name: str | None = None
    email: str | None = None


class TeamPublic(TeamBase):
    id: uuid.UUID
    project_id: uuid.UUID
    created_at: datetime | None = None
    members: list[TeamMemberPublic] = []


class TeamsPublic(SQLModel):
    data: list[TeamPublic]
    count: int


# Team Invite Models
class TeamInviteBase(SQLModel):
    role: TeamRole = Field(
        sa_type=SAEnum(
            TeamRole,
            name="teamrole",
            values_callable=lambda roles: [r.value for r in roles],
        ),
    )
    status: TeamInviteStatus = Field(
        default=TeamInviteStatus.PENDING,
        sa_type=SAEnum(
            TeamInviteStatus,
            name="teaminvitestatus",
            values_callable=lambda statuses: [s.value for s in statuses],
        ),
    )
    message: str | None = Field(default=None, max_length=2000)


class TeamInviteCreate(SQLModel):
    invitee_id: uuid.UUID
    role: TeamRole = TeamRole.MEMBER
    message: str | None = Field(default=None, max_length=2000)


class TeamInviteUpdate(SQLModel):
    status: TeamInviteStatus


class TeamInvite(TeamInviteBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    project_id: uuid.UUID = Field(
        foreign_key="project.id", nullable=False, ondelete="CASCADE", index=True
    )
    inviter_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    invitee_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    updated_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )


class TeamInvitePublic(TeamInviteBase):
    id: uuid.UUID
    project_id: uuid.UUID
    inviter_id: uuid.UUID
    invitee_id: uuid.UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None


class TeamInvitesPublic(SQLModel):
    data: list[TeamInvitePublic]
    count: int


# Application Models
class ApplicationBase(SQLModel):
    status: ApplicationStatus = Field(
        default=ApplicationStatus.PENDING,
        sa_type=SAEnum(
            ApplicationStatus,
            name="applicationstatus",
            values_callable=lambda statuses: [s.value for s in statuses],
        ),
    )
    message: str | None = Field(default=None, max_length=2000)


class ApplicationCreate(ApplicationBase):
    project_id: uuid.UUID


class ApplicationUpdate(SQLModel):
    status: ApplicationStatus | None = None
    message: str | None = Field(default=None, max_length=2000)


class Application(ApplicationBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    project_id: uuid.UUID = Field(
        foreign_key="project.id", nullable=False, ondelete="CASCADE", index=True
    )
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    updated_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    user: User | None = Relationship()
    project: Project | None = Relationship(back_populates="applications")


class ApplicationPublic(ApplicationBase):
    id: uuid.UUID
    user_id: uuid.UUID
    project_id: uuid.UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None


class ApplicationsPublic(SQLModel):
    data: list[ApplicationPublic]
    count: int


# Task Models
class TaskBase(SQLModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=2000)
    status: TaskStatus = Field(
        default=TaskStatus.BACKLOG,
        sa_type=SAEnum(
            TaskStatus,
            name="taskstatus",
            values_callable=lambda statuses: [s.value for s in statuses],
        ),
    )
    priority: Priority = Field(
        default=Priority.MEDIUM,
        sa_type=SAEnum(
            Priority,
            name="priority",
            values_callable=lambda priorities: [p.value for p in priorities],
        ),
    )
    labels: list[str] | None = None


class TaskCreate(TaskBase):
    project_id: uuid.UUID
    assignee_id: uuid.UUID | None = None


class TaskUpdate(SQLModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=2000)
    status: TaskStatus | None = None
    priority: Priority | None = None
    assignee_id: uuid.UUID | None = None
    labels: list[str] | None = None


class Task(TaskBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    project_id: uuid.UUID = Field(
        foreign_key="project.id", nullable=False, ondelete="CASCADE", index=True
    )
    assignee_id: uuid.UUID | None = Field(
        default=None, foreign_key="user.id", ondelete="SET NULL", index=True
    )
    labels: list[str] | None = Field(default=None, sa_column=Column(JSON))
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    updated_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    project: Project | None = Relationship(back_populates="tasks")
    assignee: User | None = Relationship()


class TaskPublic(TaskBase):
    id: uuid.UUID
    project_id: uuid.UUID
    assignee_id: uuid.UUID | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None


class TasksPublic(SQLModel):
    data: list[TaskPublic]
    count: int


# Milestone Models
class MilestoneBase(SQLModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=2000)
    status: MilestoneStatus = Field(
        default=MilestoneStatus.TODO,
        sa_type=SAEnum(
            MilestoneStatus,
            name="milestonestatus",
            values_callable=lambda statuses: [s.value for s in statuses],
        ),
    )
    due_date: datetime | None = None


class MilestoneCreate(MilestoneBase):
    project_id: uuid.UUID


class MilestoneUpdate(SQLModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=2000)
    status: MilestoneStatus | None = None
    due_date: datetime | None = None


class Milestone(MilestoneBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    project_id: uuid.UUID = Field(
        foreign_key="project.id", nullable=False, ondelete="CASCADE", index=True
    )
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    updated_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    project: Project | None = Relationship(back_populates="milestones")


class MilestonePublic(MilestoneBase):
    id: uuid.UUID
    project_id: uuid.UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None


class MilestonesPublic(SQLModel):
    data: list[MilestonePublic]
    count: int


# Organization Models
class OrganizationBase(SQLModel):
    name: str = Field(min_length=1, max_length=255)
    industry: str | None = Field(default=None, max_length=100)
    location: str | None = Field(default=None, max_length=200)
    size: str | None = Field(default=None, max_length=50)
    description: str | None = Field(default=None, max_length=2000)
    verified: bool = Field(default=False)


class OrganizationCreate(OrganizationBase):
    pass


class OrganizationUpdate(SQLModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    industry: str | None = Field(default=None, max_length=100)
    location: str | None = Field(default=None, max_length=200)
    size: str | None = Field(default=None, max_length=50)
    description: str | None = Field(default=None, max_length=2000)
    verified: bool | None = None


class Organization(OrganizationBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    owner_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    updated_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    owner: User | None = Relationship()


class OrganizationPublic(OrganizationBase):
    id: uuid.UUID
    owner_id: uuid.UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None


class OrganizationsPublic(SQLModel):
    data: list[OrganizationPublic]
    count: int


# Notification Models
class NotificationBase(SQLModel):
    type: NotificationType = Field(
        sa_type=SAEnum(
            NotificationType,
            name="notificationtype",
            values_callable=lambda types: [t.value for t in types],
        ),
    )
    title: str = Field(min_length=1, max_length=255)
    message: str = Field(min_length=1, max_length=2000)
    read: bool = Field(default=False)


class NotificationCreate(NotificationBase):
    user_id: uuid.UUID


class Notification(NotificationBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    user: User | None = Relationship()


class NotificationPublic(NotificationBase):
    id: uuid.UUID
    user_id: uuid.UUID
    created_at: datetime | None = None


class NotificationsPublic(SQLModel):
    data: list[NotificationPublic]
    count: int
