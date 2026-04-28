import uuid
from typing import Any

from fastapi import APIRouter, Query
from sqlmodel import col, func, or_, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    User,
    UserPublic,
    UsersPublic,
    UserRole,
    Project,
    ProjectPublic,
    ProjectsPublic,
    ProjectType,
    ProjectStatus,
)

router = APIRouter(prefix="/search", tags=["search"])


@router.get("/users", response_model=UsersPublic)
def search_users(
    session: SessionDep,
    current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    role: UserRole | None = Query(None, description="Filter by role"),
    keyword: str | None = Query(None, description="Search by name or email"),
) -> Any:
    """
    Search users with filters.
    
    - **role**: Filter by role (student, company, mentor)
    - **keyword**: Search in full_name or email
    """
    # Build base statement
    statement = select(User).where(User.is_active == True)
    count_statement = select(func.count()).select_from(User).where(User.is_active == True)
    
    # Apply role filter
    if role:
        statement = statement.where(User.role == role)
        count_statement = count_statement.where(User.role == role)
    
    # Apply keyword search
    if keyword:
        search_filter = or_(
            col(User.full_name).ilike(f"%{keyword}%"),
            col(User.email).ilike(f"%{keyword}%"),
        )
        statement = statement.where(search_filter)
        count_statement = count_statement.where(search_filter)
    
    # Get count
    count = session.exec(count_statement).one()
    
    # Get users
    statement = statement.offset(skip).limit(limit).order_by(col(User.created_at).desc())
    users = session.exec(statement).all()
    
    return UsersPublic(data=list(users), count=count)


@router.get("/projects", response_model=ProjectsPublic)
def search_projects(
    session: SessionDep,
    current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    type: ProjectType | None = Query(None, description="Filter by type"),
    status: ProjectStatus | None = Query(None, description="Filter by status"),
    keyword: str | None = Query(None, description="Search by name or description"),
) -> Any:
    """
    Search projects with filters.
    
    - **type**: Filter by type (startup, outsource)
    - **status**: Filter by status
    - **keyword**: Search in name or description
    """
    # Build base statement
    statement = select(Project)
    count_statement = select(func.count()).select_from(Project)
    
    # Apply type filter
    if type:
        statement = statement.where(Project.type == type)
        count_statement = count_statement.where(Project.type == type)
    
    # Apply status filter
    if status:
        statement = statement.where(Project.status == status)
        count_statement = count_statement.where(Project.status == status)
    
    # Apply keyword search
    if keyword:
        search_filter = or_(
            col(Project.name).ilike(f"%{keyword}%"),
            col(Project.description).ilike(f"%{keyword}%"),
        )
        statement = statement.where(search_filter)
        count_statement = count_statement.where(search_filter)
    
    # Get count
    count = session.exec(count_statement).one()
    
    # Get projects
    statement = statement.offset(skip).limit(limit).order_by(col(Project.created_at).desc())
    projects = session.exec(statement).all()
    
    return ProjectsPublic(data=list(projects), count=count)
