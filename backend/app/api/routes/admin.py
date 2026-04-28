import uuid
from typing import Any
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import col, func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    User,
    UserRole,
    Project,
    ProjectPublic,
    ProjectUpdate,
    ProjectStatus,
    Message,
)
import app.crud as crud

router = APIRouter(prefix="/admin", tags=["admin"])


def require_admin(current_user: CurrentUser) -> None:
    """Helper to check if user is admin"""
    if not current_user.is_superuser:
        raise HTTPException(status_code=403, detail="Admin privileges required")


@router.get("/analytics/users")
def get_users_analytics(
    session: SessionDep,
    current_user: CurrentUser,
) -> Any:
    """
    Get user analytics for admin dashboard.
    
    Returns statistics about user growth, active users, role distribution.
    
    Permissions: Admin only
    """
    require_admin(current_user)
    
    # Total users
    total_users = session.exec(select(func.count()).select_from(User)).one()
    
    # Active users
    active_users = session.exec(
        select(func.count()).select_from(User).where(User.is_active == True)
    ).one()
    
    # Users by role
    role_statement = (
        select(User.role, func.count(User.id).label("count"))
        .group_by(User.role)
    )
    role_distribution = {}
    for role, count in session.exec(role_statement).all():
        role_distribution[role.value] = count
    
    # New users in last 30 days
    thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
    new_users_30d = session.exec(
        select(func.count())
        .select_from(User)
        .where(col(User.created_at) >= thirty_days_ago)
    ).one()
    
    # Users created per day in last 7 days (for growth chart)
    seven_days_ago = datetime.now(timezone.utc) - timedelta(days=7)
    growth_data = []
    for i in range(7):
        day_start = seven_days_ago + timedelta(days=i)
        day_end = day_start + timedelta(days=1)
        count = session.exec(
            select(func.count())
            .select_from(User)
            .where(
                col(User.created_at) >= day_start,
                col(User.created_at) < day_end,
            )
        ).one()
        growth_data.append({
            "date": day_start.strftime("%Y-%m-%d"),
            "count": count,
        })
    
    return {
        "total_users": total_users,
        "active_users": active_users,
        "inactive_users": total_users - active_users,
        "new_users_30d": new_users_30d,
        "role_distribution": role_distribution,
        "growth_data": growth_data,
    }


@router.get("/analytics/projects")
def get_projects_analytics(
    session: SessionDep,
    current_user: CurrentUser,
) -> Any:
    """
    Get project analytics for admin dashboard.
    
    Returns statistics about projects by type, status, activity.
    
    Permissions: Admin only
    """
    require_admin(current_user)
    
    # Total projects
    total_projects = session.exec(select(func.count()).select_from(Project)).one()
    
    # Projects by type
    type_statement = (
        select(Project.type, func.count(Project.id).label("count"))
        .group_by(Project.type)
    )
    type_distribution = {}
    for proj_type, count in session.exec(type_statement).all():
        type_distribution[proj_type.value] = count
    
    # Projects by status
    status_statement = (
        select(Project.status, func.count(Project.id).label("count"))
        .group_by(Project.status)
    )
    status_distribution = {}
    for status, count in session.exec(status_statement).all():
        status_distribution[status.value] = count
    
    # New projects in last 30 days
    thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
    new_projects_30d = session.exec(
        select(func.count())
        .select_from(Project)
        .where(col(Project.created_at) >= thirty_days_ago)
    ).one()
    
    # Projects needing moderation (pending status)
    pending_moderation = session.exec(
        select(func.count())
        .select_from(Project)
        .where(Project.status == ProjectStatus.PENDING)
    ).one()
    
    return {
        "total_projects": total_projects,
        "new_projects_30d": new_projects_30d,
        "pending_moderation": pending_moderation,
        "type_distribution": type_distribution,
        "status_distribution": status_distribution,
    }


@router.patch("/projects/{id}/moderate", response_model=ProjectPublic)
def moderate_project(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    status: ProjectStatus = Query(..., description="New status (approved/rejected)"),
) -> Any:
    """
    Moderate a project (approve or reject).
    
    Permissions: Admin only
    """
    require_admin(current_user)
    
    # Get project
    project = crud.get_project(session=session, project_id=id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Update status
    if status not in [ProjectStatus.APPROVED, ProjectStatus.REJECTED]:
        raise HTTPException(
            status_code=400,
            detail="Status must be 'approved' or 'rejected' for moderation",
        )
    
    project_update = ProjectUpdate(status=status)
    project = crud.update_project(
        session=session, db_project=project, project_in=project_update
    )
    
    # TODO: Send notification to project owner
    
    return project


@router.patch("/users/{id}/ban")
def ban_user(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    banned: bool = Query(..., description="Ban (true) or unban (false)"),
) -> Message:
    """
    Ban or unban a user.
    
    Permissions: Admin only
    """
    require_admin(current_user)
    
    # Get user
    user = session.get(User, id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Can't ban yourself
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot ban yourself")
    
    # Can't ban other admins
    if user.is_superuser:
        raise HTTPException(status_code=400, detail="Cannot ban other administrators")
    
    # Update active status
    user.is_active = not banned
    session.add(user)
    session.commit()
    
    action = "banned" if banned else "unbanned"
    return Message(message=f"User {action} successfully")
