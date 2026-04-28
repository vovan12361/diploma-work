import uuid
from typing import Any

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import func, select

import app.crud as crud
from app.api.deps import CurrentUser, SessionDep
from app.models import (
    Message,
    Task,
    TaskCreate,
    TaskPublic,
    TasksPublic,
    TaskStatus,
    TaskUpdate,
)

router = APIRouter(prefix="/tasks", tags=["tasks"])


def _is_project_team_member(
    *, session: SessionDep, project_id: uuid.UUID, user_id: uuid.UUID
) -> bool:
    team = crud.get_team_by_project(session=session, project_id=project_id)
    if not team:
        return False
    membership = crud.get_team_member(session=session, team_id=team.id, user_id=user_id)
    return membership is not None


@router.post("/", response_model=TaskPublic)
def create_task(
    *, session: SessionDep, current_user: CurrentUser, task_in: TaskCreate
) -> Any:
    """
    Create a new task.

    Permissions: Project owner/member or admin
    """
    # Check if project exists
    project = crud.get_project(session=session, project_id=task_in.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Check permissions (project owner, team member, or admin)
    if not current_user.is_superuser and project.owner_id != current_user.id:
        if not _is_project_team_member(
            session=session, project_id=project.id, user_id=current_user.id
        ):
            raise HTTPException(status_code=403, detail="Not enough permissions")

    # Create task
    task = crud.create_task(session=session, task_in=task_in)
    return task


@router.get("/", response_model=TasksPublic)
def read_tasks(
    session: SessionDep,
    current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    project_id: uuid.UUID | None = Query(None, description="Filter by project"),
    status: TaskStatus | None = Query(None, description="Filter by status"),
    assignee_id: uuid.UUID | None = Query(None, description="Filter by assignee"),
) -> Any:
    """
    Get tasks with filters.

    - **project_id**: Filter tasks by project
    - **status**: Filter by status (backlog, in_progress, review, done)
    - **assignee_id**: Filter by assignee (defaults to current user if not admin)
    """
    # If no filters provided and not admin, default to current user's tasks
    if not project_id and not assignee_id and not current_user.is_superuser:
        assignee_id = current_user.id

    # Build query
    if project_id:
        # Build count statement
        count_statement = (
            select(func.count())
            .select_from(Task)
            .where(Task.project_id == project_id)
        )
        if status:
            count_statement = count_statement.where(Task.status == status)
        if assignee_id:
            count_statement = count_statement.where(Task.assignee_id == assignee_id)

        count = session.exec(count_statement).one()

        # Get tasks
        tasks = crud.get_project_tasks(
            session=session,
            project_id=project_id,
            status=status,
            assignee_id=assignee_id,
            skip=skip,
            limit=limit,
        )
    elif assignee_id:
        # Build count statement
        count_statement = (
            select(func.count())
            .select_from(Task)
            .where(Task.assignee_id == assignee_id)
        )
        if status:
            count_statement = count_statement.where(Task.status == status)

        count = session.exec(count_statement).one()

        # Get tasks
        tasks = crud.get_user_tasks(
            session=session,
            assignee_id=assignee_id,
            status=status,
            skip=skip,
            limit=limit,
        )
    else:
        # Admin can get all tasks
        if not current_user.is_superuser:
            raise HTTPException(
                status_code=400,
                detail="Must provide project_id or assignee_id filter",
            )

        statement = select(Task).offset(skip).limit(limit)
        if status:
            statement = statement.where(Task.status == status)

        count_statement = select(func.count()).select_from(Task)
        if status:
            count_statement = count_statement.where(Task.status == status)

        count = session.exec(count_statement).one()
        tasks = list(session.exec(statement).all())

    return TasksPublic(data=tasks, count=count)


@router.get("/{id}", response_model=TaskPublic)
def read_task(session: SessionDep, current_user: CurrentUser, id: uuid.UUID) -> Any:
    """
    Get task by ID.
    """
    task = crud.get_task(session=session, task_id=id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Check permissions
    project = crud.get_project(session=session, project_id=task.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if (
        not current_user.is_superuser
        and project.owner_id != current_user.id
        and task.assignee_id != current_user.id
    ):
        if not _is_project_team_member(
            session=session, project_id=project.id, user_id=current_user.id
        ):
            raise HTTPException(status_code=403, detail="Not enough permissions")

    return task


@router.patch("/{id}", response_model=TaskPublic)
def update_task(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    task_in: TaskUpdate,
) -> Any:
    """
    Update a task.

    Permissions: Project owner, assignee, or admin
    """
    task = crud.get_task(session=session, task_id=id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Check permissions
    project = crud.get_project(session=session, project_id=task.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if (
        not current_user.is_superuser
        and project.owner_id != current_user.id
        and task.assignee_id != current_user.id
    ):
        if not _is_project_team_member(
            session=session, project_id=project.id, user_id=current_user.id
        ):
            raise HTTPException(status_code=403, detail="Not enough permissions")

    # Update task
    task = crud.update_task(session=session, db_task=task, task_in=task_in)
    return task


@router.delete("/{id}")
def delete_task(
    session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a task.

    Permissions: Project owner or admin
    """
    task = crud.get_task(session=session, task_id=id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Check permissions
    project = crud.get_project(session=session, project_id=task.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    # Delete task
    crud.delete_task(session=session, db_task=task)
    return Message(message="Task deleted successfully")
