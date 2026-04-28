import uuid
from datetime import datetime, timezone
from typing import Any

from sqlmodel import Session, select, col, or_

from app.core.security import get_password_hash, verify_password
from app.models import (
    Item,
    ItemCreate,
    User,
    UserCreate,
    UserUpdate,
    Project,
    ProjectCreate,
    ProjectUpdate,
    ProjectType,
    ProjectStatus,
    Team,
    TeamBase,
    TeamMember,
    TeamMemberCreate,
    TeamMemberBase,
    TeamMemberPublic,
    TeamInvite,
    TeamInviteCreate,
    TeamInvitePublic,
    TeamInviteStatus,
    TeamRole,
    Application,
    ApplicationCreate,
    ApplicationUpdate,
    ApplicationStatus,
    Task,
    TaskCreate,
    TaskUpdate,
    TaskStatus,
    Priority,
    Milestone,
    MilestoneCreate,
    MilestoneUpdate,
    MilestoneStatus,
    Organization,
    OrganizationCreate,
    OrganizationUpdate,
    Notification,
    NotificationCreate,
    NotificationType,
)


def create_user(*, session: Session, user_create: UserCreate) -> User:
    db_obj = User.model_validate(
        user_create, update={"hashed_password": get_password_hash(user_create.password)}
    )
    session.add(db_obj)
    session.commit()
    session.refresh(db_obj)
    return db_obj


def update_user(*, session: Session, db_user: User, user_in: UserUpdate) -> Any:
    user_data = user_in.model_dump(exclude_unset=True)
    extra_data = {}
    if "password" in user_data:
        password = user_data["password"]
        hashed_password = get_password_hash(password)
        extra_data["hashed_password"] = hashed_password
    db_user.sqlmodel_update(user_data, update=extra_data)
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    return db_user


def get_user_by_email(*, session: Session, email: str) -> User | None:
    statement = select(User).where(User.email == email)
    session_user = session.exec(statement).first()
    return session_user


# Dummy hash to use for timing attack prevention when user is not found
# This is an Argon2 hash of a random password, used to ensure constant-time comparison
DUMMY_HASH = "$argon2id$v=19$m=65536,t=3,p=4$MjQyZWE1MzBjYjJlZTI0Yw$YTU4NGM5ZTZmYjE2NzZlZjY0ZWY3ZGRkY2U2OWFjNjk"


def authenticate(*, session: Session, email: str, password: str) -> User | None:
    db_user = get_user_by_email(session=session, email=email)
    if not db_user:
        # Prevent timing attacks by running password verification even when user doesn't exist
        # This ensures the response time is similar whether or not the email exists
        verify_password(password, DUMMY_HASH)
        return None
    verified, updated_password_hash = verify_password(password, db_user.hashed_password)
    if not verified:
        return None
    if updated_password_hash:
        db_user.hashed_password = updated_password_hash
        session.add(db_user)
        session.commit()
        session.refresh(db_user)
    return db_user


def create_item(*, session: Session, item_in: ItemCreate, owner_id: uuid.UUID) -> Item:
    db_item = Item.model_validate(item_in, update={"owner_id": owner_id})
    session.add(db_item)
    session.commit()
    session.refresh(db_item)
    return db_item


# ============================================================================
# PROJECT CRUD
# ============================================================================


def create_project(
    *, session: Session, project_in: ProjectCreate, owner_id: uuid.UUID
) -> Project:
    db_project = Project.model_validate(project_in, update={"owner_id": owner_id})
    session.add(db_project)
    session.commit()
    session.refresh(db_project)
    return db_project


def get_project(*, session: Session, project_id: uuid.UUID) -> Project | None:
    return session.get(Project, project_id)


def get_projects(
    *,
    session: Session,
    skip: int = 0,
    limit: int = 100,
    owner_id: uuid.UUID | None = None,
    project_type: ProjectType | None = None,
    status: ProjectStatus | None = None,
) -> list[Project]:
    statement = select(Project)
    if owner_id:
        statement = statement.where(Project.owner_id == owner_id)
    if project_type:
        statement = statement.where(Project.type == project_type)
    if status:
        statement = statement.where(Project.status == status)
    statement = statement.offset(skip).limit(limit)
    return list(session.exec(statement).all())


def update_project(
    *, session: Session, db_project: Project, project_in: ProjectUpdate
) -> Project:
    project_data = project_in.model_dump(exclude_unset=True)
    if "updated_at" not in project_data:
        project_data["updated_at"] = datetime.now(timezone.utc)
    db_project.sqlmodel_update(project_data)
    session.add(db_project)
    session.commit()
    session.refresh(db_project)
    return db_project


def delete_project(*, session: Session, db_project: Project) -> None:
    session.delete(db_project)
    session.commit()


# ============================================================================
# TEAM CRUD
# ============================================================================


def create_team(
    *, session: Session, team_name: str, project_id: uuid.UUID, description: str | None = None
) -> Team:
    db_team = Team(name=team_name, project_id=project_id, description=description)
    session.add(db_team)
    session.commit()
    session.refresh(db_team)
    return db_team


def get_team_by_project(*, session: Session, project_id: uuid.UUID) -> Team | None:
    statement = select(Team).where(Team.project_id == project_id)
    return session.exec(statement).first()


def add_team_member(
    *,
    session: Session,
    team_id: uuid.UUID,
    user_id: uuid.UUID,
    role: TeamRole,
) -> TeamMember:
    db_member = TeamMember(team_id=team_id, user_id=user_id, role=role)
    session.add(db_member)
    session.commit()
    session.refresh(db_member)
    return db_member


def get_team_members(*, session: Session, team_id: uuid.UUID) -> list[TeamMemberPublic]:
    statement = select(TeamMember).where(TeamMember.team_id == team_id)
    members = list(session.exec(statement).all())
    result = []
    for member in members:
        user = session.get(User, member.user_id) if member.user_id else None
        public_member = TeamMemberPublic(
            id=member.id,
            user_id=member.user_id,
            team_id=member.team_id,
            role=member.role,
            joined_at=member.joined_at,
            full_name=user.full_name if user else None,
            email=user.email if user else None,
        )
        result.append(public_member)
    return result


def get_team_member(
    *, session: Session, team_id: uuid.UUID, user_id: uuid.UUID
) -> TeamMember | None:
    statement = select(TeamMember).where(
        TeamMember.team_id == team_id, TeamMember.user_id == user_id
    )
    return session.exec(statement).first()


def update_team_member_role(
    *, session: Session, db_member: TeamMember, role: TeamRole
) -> TeamMember:
    db_member.role = role
    session.add(db_member)
    session.commit()
    session.refresh(db_member)
    return db_member


def remove_team_member(*, session: Session, db_member: TeamMember) -> None:
    session.delete(db_member)
    session.commit()


# Team Invite CRUD
def create_team_invite(
    *,
    session: Session,
    project_id: uuid.UUID,
    inviter_id: uuid.UUID,
    invitee_id: uuid.UUID,
    role: TeamRole,
    message: str | None,
) -> TeamInvite:
    db_invite = TeamInvite(
        project_id=project_id,
        inviter_id=inviter_id,
        invitee_id=invitee_id,
        role=role,
        message=message,
    )
    session.add(db_invite)
    session.commit()
    session.refresh(db_invite)
    return db_invite


def get_team_invite(*, session: Session, invite_id: uuid.UUID) -> TeamInvite | None:
    return session.get(TeamInvite, invite_id)


def get_project_invites(
    *,
    session: Session,
    project_id: uuid.UUID,
    status: TeamInviteStatus | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[TeamInvite]:
    statement = select(TeamInvite).where(TeamInvite.project_id == project_id)
    if status:
        statement = statement.where(TeamInvite.status == status)
    statement = statement.offset(skip).limit(limit)
    return list(session.exec(statement).all())


def get_user_invites(
    *,
    session: Session,
    user_id: uuid.UUID,
    status: TeamInviteStatus | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[TeamInvite]:
    statement = select(TeamInvite).where(TeamInvite.invitee_id == user_id)
    if status:
        statement = statement.where(TeamInvite.status == status)
    statement = statement.offset(skip).limit(limit)
    return list(session.exec(statement).all())


def update_team_invite(
    *,
    session: Session,
    db_invite: TeamInvite,
    status: TeamInviteStatus,
) -> TeamInvite:
    db_invite.status = status
    db_invite.updated_at = datetime.now(timezone.utc)
    session.add(db_invite)
    session.commit()
    session.refresh(db_invite)
    return db_invite


# ============================================================================
# APPLICATION CRUD
# ============================================================================


def create_application(
    *,
    session: Session,
    application_in: ApplicationCreate,
    user_id: uuid.UUID,
) -> Application:
    db_application = Application.model_validate(
        application_in, update={"user_id": user_id}
    )
    session.add(db_application)
    session.commit()
    session.refresh(db_application)
    return db_application


def get_application(
    *, session: Session, application_id: uuid.UUID
) -> Application | None:
    return session.get(Application, application_id)


def get_user_applications(
    *, session: Session, user_id: uuid.UUID, skip: int = 0, limit: int = 100
) -> list[Application]:
    statement = (
        select(Application)
        .where(Application.user_id == user_id)
        .offset(skip)
        .limit(limit)
    )
    return list(session.exec(statement).all())


def get_project_applications(
    *,
    session: Session,
    project_id: uuid.UUID,
    status: ApplicationStatus | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Application]:
    statement = select(Application).where(Application.project_id == project_id)
    if status:
        statement = statement.where(Application.status == status)
    statement = statement.offset(skip).limit(limit)
    return list(session.exec(statement).all())


def update_application(
    *, session: Session, db_application: Application, application_in: ApplicationUpdate
) -> Application:
    application_data = application_in.model_dump(exclude_unset=True)
    if "updated_at" not in application_data:
        application_data["updated_at"] = datetime.now(timezone.utc)
    db_application.sqlmodel_update(application_data)
    session.add(db_application)
    session.commit()
    session.refresh(db_application)
    return db_application


# ============================================================================
# TASK CRUD
# ============================================================================


def create_task(
    *, session: Session, task_in: TaskCreate
) -> Task:
    db_task = Task.model_validate(task_in)
    session.add(db_task)
    session.commit()
    session.refresh(db_task)
    return db_task


def get_task(*, session: Session, task_id: uuid.UUID) -> Task | None:
    return session.get(Task, task_id)


def get_project_tasks(
    *,
    session: Session,
    project_id: uuid.UUID,
    status: TaskStatus | None = None,
    assignee_id: uuid.UUID | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Task]:
    statement = select(Task).where(Task.project_id == project_id)
    if status:
        statement = statement.where(Task.status == status)
    if assignee_id:
        statement = statement.where(Task.assignee_id == assignee_id)
    statement = statement.offset(skip).limit(limit)
    return list(session.exec(statement).all())


def get_user_tasks(
    *,
    session: Session,
    assignee_id: uuid.UUID,
    status: TaskStatus | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Task]:
    statement = select(Task).where(Task.assignee_id == assignee_id)
    if status:
        statement = statement.where(Task.status == status)
    statement = statement.offset(skip).limit(limit)
    return list(session.exec(statement).all())


def update_task(*, session: Session, db_task: Task, task_in: TaskUpdate) -> Task:
    task_data = task_in.model_dump(exclude_unset=True)
    if "updated_at" not in task_data:
        task_data["updated_at"] = datetime.now(timezone.utc)
    db_task.sqlmodel_update(task_data)
    session.add(db_task)
    session.commit()
    session.refresh(db_task)
    return db_task


def delete_task(*, session: Session, db_task: Task) -> None:
    session.delete(db_task)
    session.commit()


# ============================================================================
# MILESTONE CRUD
# ============================================================================


def create_milestone(
    *, session: Session, milestone_in: MilestoneCreate
) -> Milestone:
    db_milestone = Milestone.model_validate(milestone_in)
    session.add(db_milestone)
    session.commit()
    session.refresh(db_milestone)
    return db_milestone


def get_milestone(*, session: Session, milestone_id: uuid.UUID) -> Milestone | None:
    return session.get(Milestone, milestone_id)


def get_project_milestones(
    *,
    session: Session,
    project_id: uuid.UUID,
    status: MilestoneStatus | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Milestone]:
    statement = select(Milestone).where(Milestone.project_id == project_id)
    if status:
        statement = statement.where(Milestone.status == status)
    statement = statement.offset(skip).limit(limit)
    return list(session.exec(statement).all())


def update_milestone(
    *, session: Session, db_milestone: Milestone, milestone_in: MilestoneUpdate
) -> Milestone:
    milestone_data = milestone_in.model_dump(exclude_unset=True)
    if "updated_at" not in milestone_data:
        milestone_data["updated_at"] = datetime.now(timezone.utc)
    db_milestone.sqlmodel_update(milestone_data)
    session.add(db_milestone)
    session.commit()
    session.refresh(db_milestone)
    return db_milestone


def delete_milestone(*, session: Session, db_milestone: Milestone) -> None:
    session.delete(db_milestone)
    session.commit()


# ============================================================================
# ORGANIZATION CRUD
# ============================================================================


def create_organization(
    *, session: Session, organization_in: OrganizationCreate, owner_id: uuid.UUID
) -> Organization:
    db_organization = Organization.model_validate(
        organization_in, update={"owner_id": owner_id}
    )
    session.add(db_organization)
    session.commit()
    session.refresh(db_organization)
    return db_organization


def get_organization(
    *, session: Session, organization_id: uuid.UUID
) -> Organization | None:
    return session.get(Organization, organization_id)


def get_organizations(
    *, session: Session, skip: int = 0, limit: int = 100
) -> list[Organization]:
    statement = select(Organization).offset(skip).limit(limit)
    return list(session.exec(statement).all())


def update_organization(
    *,
    session: Session,
    db_organization: Organization,
    organization_in: OrganizationUpdate,
) -> Organization:
    organization_data = organization_in.model_dump(exclude_unset=True)
    if "updated_at" not in organization_data:
        organization_data["updated_at"] = datetime.now(timezone.utc)
    db_organization.sqlmodel_update(organization_data)
    session.add(db_organization)
    session.commit()
    session.refresh(db_organization)
    return db_organization


def delete_organization(*, session: Session, db_organization: Organization) -> None:
    session.delete(db_organization)
    session.commit()


# ============================================================================
# NOTIFICATION CRUD
# ============================================================================


def create_notification(
    *, session: Session, notification_in: NotificationCreate
) -> Notification:
    db_notification = Notification.model_validate(notification_in)
    session.add(db_notification)
    session.commit()
    session.refresh(db_notification)
    return db_notification


def get_user_notifications(
    *,
    session: Session,
    user_id: uuid.UUID,
    read: bool | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Notification]:
    statement = select(Notification).where(Notification.user_id == user_id)
    if read is not None:
        statement = statement.where(Notification.read == read)
    statement = statement.order_by(col(Notification.created_at).desc())
    statement = statement.offset(skip).limit(limit)
    return list(session.exec(statement).all())


def mark_notification_as_read(
    *, session: Session, db_notification: Notification
) -> Notification:
    db_notification.read = True
    session.add(db_notification)
    session.commit()
    session.refresh(db_notification)
    return db_notification


def delete_notification(*, session: Session, db_notification: Notification) -> None:
    session.delete(db_notification)
    session.commit()
