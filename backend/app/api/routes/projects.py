import uuid
from typing import Any

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import col, func, or_, select

import app.crud as crud
from app.api.deps import CurrentUser, SessionDep
from app.models import (
    Message,
    Project,
    ProjectCreate,
    ProjectPublic,
    ProjectsPublic,
    ProjectStatus,
    ProjectType,
    ProjectUpdate,
    Task,
    Team,
    TeamMember,
    TeamRole,
)

router = APIRouter(prefix="/projects", tags=["projects"])


@router.post("/", response_model=ProjectPublic)
def create_project(
    *, session: SessionDep, current_user: CurrentUser, project_in: ProjectCreate
) -> Any:
    """
    Create new project.
    """
    project = crud.create_project(
        session=session, project_in=project_in, owner_id=current_user.id
    )

    # Create default team workspace for each project and add owner as founder.
    team = crud.create_team(
        session=session,
        team_name=f"{project.name} Team",
        project_id=project.id,
        description=f"Main workspace team for {project.name}",
    )
    crud.add_team_member(
        session=session,
        team_id=team.id,
        user_id=current_user.id,
        role=TeamRole.FOUNDER,
    )

    return project


@router.get("/", response_model=ProjectsPublic)
def read_projects(
    session: SessionDep,
    current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    type: ProjectType | None = Query(None, description="Filter by project type"),
    status: ProjectStatus | None = Query(None, description="Filter by status"),
    owner_id: uuid.UUID | None = Query(None, description="Filter by owner ID"),
) -> Any:
    """
    Retrieve projects with optional filters.

    - **type**: Filter by startup or outsource
    - **status**: Filter by project status
    - **owner_id**: Filter by owner (defaults to current user for non-admins)
    """
    statement = select(Project)
    count_statement = select(func.count()).select_from(Project)

    if not current_user.is_superuser and owner_id is None:
        member_team_ids = select(TeamMember.team_id).where(
            TeamMember.user_id == current_user.id
        )
        member_project_ids = select(Team.project_id).where(
            col(Team.id).in_(member_team_ids)
        )
        access_filter = or_(
            Project.owner_id == current_user.id,
            col(Project.id).in_(member_project_ids),
        )
        statement = statement.where(access_filter)
        count_statement = count_statement.where(access_filter)
    elif owner_id:
        statement = statement.where(Project.owner_id == owner_id)
        count_statement = count_statement.where(Project.owner_id == owner_id)

    if type:
        statement = statement.where(Project.type == type)
        count_statement = count_statement.where(Project.type == type)
    if status:
        statement = statement.where(Project.status == status)
        count_statement = count_statement.where(Project.status == status)

    count = session.exec(count_statement).one()
    projects = list(
        session.exec(statement.order_by(col(Project.created_at).desc()).offset(skip).limit(limit)).all()
    )

    return ProjectsPublic(data=projects, count=count)


@router.get("/{id}", response_model=ProjectPublic)
def read_project(session: SessionDep, current_user: CurrentUser, id: uuid.UUID) -> Any:
    """
    Get project by ID.
    """
    project = crud.get_project(session=session, project_id=id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Check permissions: admin can see all, owner can see their own,
    # team members and assignees can see projects where they participate.
    if not current_user.is_superuser and project.owner_id != current_user.id:
        team = crud.get_team_by_project(session=session, project_id=project.id)
        is_team_member = False
        if team:
            is_team_member = (
                crud.get_team_member(
                    session=session,
                    team_id=team.id,
                    user_id=current_user.id,
                )
                is not None
            )

        has_assigned_tasks = (
            session.exec(
                select(Task.id)
                .where(Task.project_id == project.id, Task.assignee_id == current_user.id)
                .limit(1)
            ).first()
            is not None
        )

        if not is_team_member and not has_assigned_tasks:
            raise HTTPException(status_code=403, detail="Not enough permissions")

    return project


@router.patch("/{id}", response_model=ProjectPublic)
def update_project(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    project_in: ProjectUpdate,
) -> Any:
    """
    Update a project.
    """
    project = crud.get_project(session=session, project_id=id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Check permissions: admin can update all, owner can update their own
    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    project = crud.update_project(
        session=session, db_project=project, project_in=project_in
    )
    return project


@router.delete("/{id}")
def delete_project(
    session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a project.
    """
    project = crud.get_project(session=session, project_id=id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Check permissions: admin can delete all, owner can delete their own
    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    crud.delete_project(session=session, db_project=project)
    return Message(message="Project deleted successfully")
