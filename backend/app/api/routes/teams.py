import uuid
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    Message,
    Project,
    Team,
    TeamMember,
    TeamMemberPublic,
    TeamPublic,
    TeamsPublic,
    TeamRole,
)
import app.crud as crud

router = APIRouter(prefix="/projects/{project_id}/team", tags=["teams"])


@router.post("/", response_model=TeamMemberPublic)
def add_team_member(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
    user_id: uuid.UUID,
    role: TeamRole,
) -> Any:
    """
    Add a member to project team.
    
    - **user_id**: ID of user to add
    - **role**: Role in team (founder, co_founder, member, part_time, advisor, mentor)
    
    Permissions: Project owner or admin
    """
    # Get project and check permissions
    project = crud.get_project(session=session, project_id=project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Get or create team for this project
    team = crud.get_team_by_project(session=session, project_id=project_id)
    if not team:
        team = crud.create_team(
            session=session,
            team_name=f"{project.name} Team",
            project_id=project_id,
            description=f"Team for {project.name}",
        )
    
    # Check if member already exists
    existing_member = crud.get_team_member(
        session=session, team_id=team.id, user_id=user_id
    )
    if existing_member:
        raise HTTPException(status_code=400, detail="User is already a team member")
    
    # Add member
    member = crud.add_team_member(
        session=session, team_id=team.id, user_id=user_id, role=role
    )
    return member


@router.get("/", response_model=list[TeamMemberPublic])
def get_team_members(
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
) -> Any:
    """
    Get all team members for a project.
    
    Permissions: Anyone can view (for now)
    """
    # Get project
    project = crud.get_project(session=session, project_id=project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Get team
    team = crud.get_team_by_project(session=session, project_id=project_id)
    if not team:
        return []
    
    # Get members
    members = crud.get_team_members(session=session, team_id=team.id)
    return members


@router.patch("/{user_id}", response_model=TeamMemberPublic)
def update_team_member_role(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
    user_id: uuid.UUID,
    role: TeamRole,
) -> Any:
    """
    Update team member's role.
    
    Permissions: Project owner or admin
    """
    # Get project and check permissions
    project = crud.get_project(session=session, project_id=project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Get team
    team = crud.get_team_by_project(session=session, project_id=project_id)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    # Get member
    member = crud.get_team_member(session=session, team_id=team.id, user_id=user_id)
    if not member:
        raise HTTPException(status_code=404, detail="Team member not found")
    
    # Update role
    member = crud.update_team_member_role(session=session, db_member=member, role=role)
    return member


@router.delete("/{user_id}")
def remove_team_member(
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
    user_id: uuid.UUID,
) -> Message:
    """
    Remove a member from project team.
    
    Permissions: Project owner or admin
    """
    # Get project and check permissions
    project = crud.get_project(session=session, project_id=project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Get team
    team = crud.get_team_by_project(session=session, project_id=project_id)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    # Get member
    member = crud.get_team_member(session=session, team_id=team.id, user_id=user_id)
    if not member:
        raise HTTPException(status_code=404, detail="Team member not found")
    
    # Remove member
    crud.remove_team_member(session=session, db_member=member)
    return Message(message="Team member removed successfully")
