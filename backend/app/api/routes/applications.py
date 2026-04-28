import uuid
from typing import Any

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import func, select

import app.crud as crud
from app.api.deps import CurrentUser, SessionDep
from app.models import (
    Application,
    ApplicationCreate,
    ApplicationPublic,
    ApplicationsPublic,
    ApplicationStatus,
    ApplicationUpdate,
    TeamRole,
)

router = APIRouter(prefix="/applications", tags=["applications"])


@router.post("/", response_model=ApplicationPublic)
def create_application(
    *, session: SessionDep, current_user: CurrentUser, application_in: ApplicationCreate
) -> Any:
    """
    Submit an application to join a project.
    """
    # Check if project exists
    project = crud.get_project(session=session, project_id=application_in.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Can't apply to your own project
    if project.owner_id == current_user.id:
        raise HTTPException(
            status_code=400, detail="Cannot apply to your own project"
        )

    # Check if already applied
    existing_apps = crud.get_user_applications(session=session, user_id=current_user.id)
    for app in existing_apps:
        if app.project_id == application_in.project_id and app.status == ApplicationStatus.PENDING:
            raise HTTPException(
                status_code=400, detail="You already have a pending application for this project"
            )

    # Create application
    application = crud.create_application(
        session=session, application_in=application_in, user_id=current_user.id
    )
    return application


@router.get("/", response_model=ApplicationsPublic)
def read_applications(
    session: SessionDep,
    current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    status: ApplicationStatus | None = Query(None, description="Filter by status"),
    project_id: uuid.UUID | None = Query(None, description="Filter by project"),
) -> Any:
    """
    Get my applications.

    Returns applications submitted by the current user.
    """
    # Build count statement
    count_statement = (
        select(func.count())
        .select_from(Application)
        .where(Application.user_id == current_user.id)
    )
    if status:
        count_statement = count_statement.where(Application.status == status)
    if project_id:
        count_statement = count_statement.where(Application.project_id == project_id)

    count = session.exec(count_statement).one()

    # Get applications
    applications = crud.get_user_applications(
        session=session, user_id=current_user.id, skip=skip, limit=limit
    )

    # Filter by status and project if needed
    if status or project_id:
        applications = [
            app for app in applications
            if (not status or app.status == status)
            and (not project_id or app.project_id == project_id)
        ]

    return ApplicationsPublic(data=applications, count=count)


@router.get("/project/{project_id}", response_model=ApplicationsPublic)
def read_project_applications(
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
    skip: int = 0,
    limit: int = 100,
    status: ApplicationStatus | None = Query(None, description="Filter by status"),
) -> Any:
    """
    Get applications for a specific project.

    Permissions: Project owner or admin
    """
    # Check if project exists and user has permissions
    project = crud.get_project(session=session, project_id=project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    # Build count statement
    count_statement = (
        select(func.count())
        .select_from(Application)
        .where(Application.project_id == project_id)
    )
    if status:
        count_statement = count_statement.where(Application.status == status)

    count = session.exec(count_statement).one()

    # Get applications
    applications = crud.get_project_applications(
        session=session, project_id=project_id, status=status, skip=skip, limit=limit
    )

    return ApplicationsPublic(data=applications, count=count)


@router.patch("/{id}", response_model=ApplicationPublic)
def update_application(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    application_in: ApplicationUpdate,
) -> Any:
    """
    Accept or reject an application.

    Permissions: Project owner or admin
    """
    # Get application
    application = crud.get_application(session=session, application_id=id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    # Get project and check permissions
    project = crud.get_project(session=session, project_id=application.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    # Update application
    application = crud.update_application(
        session=session, db_application=application, application_in=application_in
    )

    if application.status == ApplicationStatus.ACCEPTED:
        team = crud.get_team_by_project(session=session, project_id=project.id)
        if not team:
            team = crud.create_team(
                session=session,
                team_name=f"{project.name} Team",
                project_id=project.id,
                description=f"Team for {project.name}",
            )

        existing_member = crud.get_team_member(
            session=session,
            team_id=team.id,
            user_id=application.user_id,
        )
        if not existing_member:
            crud.add_team_member(
                session=session,
                team_id=team.id,
                user_id=application.user_id,
                role=TeamRole.MEMBER,
            )

    return application
