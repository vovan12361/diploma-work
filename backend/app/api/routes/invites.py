import uuid
from typing import Any

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import func, select

import app.crud as crud
from app.api.deps import CurrentUser, SessionDep
from app.models import (
    Message,
    TeamInvite,
    TeamInviteCreate,
    TeamInvitePublic,
    TeamInvitesPublic,
    TeamInviteStatus,
    TeamInviteUpdate,
)

router = APIRouter(tags=["invites"])


@router.post("/projects/{project_id}/invites", response_model=TeamInvitePublic)
def create_project_invite(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
    invite_in: TeamInviteCreate,
) -> Any:
    project = crud.get_project(session=session, project_id=project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    if invite_in.invitee_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot invite yourself")

    existing_invites = crud.get_project_invites(
        session=session, project_id=project_id, status=TeamInviteStatus.PENDING
    )
    for invite in existing_invites:
        if invite.invitee_id == invite_in.invitee_id:
            return invite

    invite = crud.create_team_invite(
        session=session,
        project_id=project_id,
        inviter_id=current_user.id,
        invitee_id=invite_in.invitee_id,
        role=invite_in.role,
        message=invite_in.message,
    )
    return invite


@router.get("/projects/{project_id}/invites", response_model=TeamInvitesPublic)
def read_project_invites(
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
    status: TeamInviteStatus | None = Query(None, description="Filter by status"),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    project = crud.get_project(session=session, project_id=project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    count_statement = (
        select(func.count())
        .select_from(TeamInvite)
        .where(TeamInvite.project_id == project_id)
    )
    if status:
        count_statement = count_statement.where(TeamInvite.status == status)
    count = session.exec(count_statement).one()

    invites = crud.get_project_invites(
        session=session, project_id=project_id, status=status, skip=skip, limit=limit
    )
    return TeamInvitesPublic(data=invites, count=count)


@router.get("/invites", response_model=TeamInvitesPublic)
def read_my_invites(
    session: SessionDep,
    current_user: CurrentUser,
    status: TeamInviteStatus | None = Query(None, description="Filter by status"),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    count_statement = (
        select(func.count())
        .select_from(TeamInvite)
        .where(TeamInvite.invitee_id == current_user.id)
    )
    if status:
        count_statement = count_statement.where(TeamInvite.status == status)
    count = session.exec(count_statement).one()

    invites = crud.get_user_invites(
        session=session, user_id=current_user.id, status=status, skip=skip, limit=limit
    )
    return TeamInvitesPublic(data=invites, count=count)


@router.get("/invites/{invite_id}", response_model=TeamInvitePublic)
def read_invite(
    session: SessionDep, current_user: CurrentUser, invite_id: uuid.UUID
) -> Any:
    invite = crud.get_team_invite(session=session, invite_id=invite_id)
    if not invite:
        raise HTTPException(status_code=404, detail="Invite not found")

    if invite.inviter_id != current_user.id and invite.invitee_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return invite


@router.patch("/invites/{invite_id}", response_model=TeamInvitePublic)
def respond_to_invite(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    invite_id: uuid.UUID,
    invite_in: TeamInviteUpdate,
) -> Any:
    invite = crud.get_team_invite(session=session, invite_id=invite_id)
    if not invite:
        raise HTTPException(status_code=404, detail="Invite not found")

    if invite.invitee_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    invite = crud.update_team_invite(
        session=session, db_invite=invite, status=invite_in.status
    )

    if invite.status == TeamInviteStatus.ACCEPTED:
        team = crud.get_team_by_project(session=session, project_id=invite.project_id)
        if not team:
            project = crud.get_project(session=session, project_id=invite.project_id)
            if not project:
                raise HTTPException(status_code=404, detail="Project not found")
            team = crud.create_team(
                session=session,
                team_name=f"{project.name} Team",
                project_id=project.id,
                description=f"Team for {project.name}",
            )
        existing_member = crud.get_team_member(
            session=session, team_id=team.id, user_id=current_user.id
        )
        if not existing_member:
            crud.add_team_member(
                session=session,
                team_id=team.id,
                user_id=current_user.id,
                role=invite.role,
            )

    return invite


@router.delete("/invites/{invite_id}")
def delete_invite(
    session: SessionDep, current_user: CurrentUser, invite_id: uuid.UUID
) -> Message:
    invite = crud.get_team_invite(session=session, invite_id=invite_id)
    if not invite:
        raise HTTPException(status_code=404, detail="Invite not found")

    if invite.inviter_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    session.delete(invite)
    session.commit()
    return Message(message="Invite deleted successfully")
