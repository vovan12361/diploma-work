import uuid
from typing import Any

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    Message,
    Milestone,
    MilestoneCreate,
    MilestonePublic,
    MilestonesPublic,
    MilestoneUpdate,
    MilestoneStatus,
    Project,
)
import app.crud as crud

router = APIRouter(prefix="/milestones", tags=["milestones"])


@router.post("/", response_model=MilestonePublic)
def create_milestone(
    *, session: SessionDep, current_user: CurrentUser, milestone_in: MilestoneCreate
) -> Any:
    """
    Create a new milestone.
    
    Permissions: Project owner or admin
    """
    # Check if project exists
    project = crud.get_project(session=session, project_id=milestone_in.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check permissions
    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Create milestone
    milestone = crud.create_milestone(session=session, milestone_in=milestone_in)
    return milestone


@router.get("/", response_model=MilestonesPublic)
def read_milestones(
    session: SessionDep,
    current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    project_id: uuid.UUID = Query(..., description="Filter by project (required)"),
    status: MilestoneStatus | None = Query(None, description="Filter by status"),
) -> Any:
    """
    Get milestones for a project.
    
    - **project_id**: Project ID (required)
    - **status**: Filter by status (todo, in_progress, done)
    """
    # Check if project exists
    project = crud.get_project(session=session, project_id=project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Build count statement
    count_statement = (
        select(func.count())
        .select_from(Milestone)
        .where(Milestone.project_id == project_id)
    )
    if status:
        count_statement = count_statement.where(Milestone.status == status)
    
    count = session.exec(count_statement).one()
    
    # Get milestones
    milestones = crud.get_project_milestones(
        session=session, project_id=project_id, status=status, skip=skip, limit=limit
    )
    
    return MilestonesPublic(data=milestones, count=count)


@router.get("/{id}", response_model=MilestonePublic)
def read_milestone(session: SessionDep, current_user: CurrentUser, id: uuid.UUID) -> Any:
    """
    Get milestone by ID.
    """
    milestone = crud.get_milestone(session=session, milestone_id=id)
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")
    
    # Check permissions
    project = crud.get_project(session=session, project_id=milestone.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if not current_user.is_superuser and project.owner_id != current_user.id:
        # TODO: Check if user is team member
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return milestone


@router.patch("/{id}", response_model=MilestonePublic)
def update_milestone(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    milestone_in: MilestoneUpdate,
) -> Any:
    """
    Update a milestone.
    
    Permissions: Project owner or admin
    """
    milestone = crud.get_milestone(session=session, milestone_id=id)
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")
    
    # Check permissions
    project = crud.get_project(session=session, project_id=milestone.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Update milestone
    milestone = crud.update_milestone(
        session=session, db_milestone=milestone, milestone_in=milestone_in
    )
    return milestone


@router.delete("/{id}")
def delete_milestone(
    session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a milestone.
    
    Permissions: Project owner or admin
    """
    milestone = crud.get_milestone(session=session, milestone_id=id)
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")
    
    # Check permissions
    project = crud.get_project(session=session, project_id=milestone.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Delete milestone
    crud.delete_milestone(session=session, db_milestone=milestone)
    return Message(message="Milestone deleted successfully")
