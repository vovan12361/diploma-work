import uuid
from typing import Any

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    Message,
    Notification,
    NotificationPublic,
    NotificationsPublic,
)
import app.crud as crud

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("/", response_model=NotificationsPublic)
def read_notifications(
    session: SessionDep,
    current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    read: bool | None = Query(None, description="Filter by read status"),
) -> Any:
    """
    Get my notifications.
    
    - **read**: Filter by read status (true/false/null for all)
    """
    # Build count statement
    count_statement = (
        select(func.count())
        .select_from(Notification)
        .where(Notification.user_id == current_user.id)
    )
    if read is not None:
        count_statement = count_statement.where(Notification.read == read)
    
    count = session.exec(count_statement).one()
    
    # Get notifications
    notifications = crud.get_user_notifications(
        session=session, user_id=current_user.id, read=read, skip=skip, limit=limit
    )
    
    return NotificationsPublic(data=notifications, count=count)


@router.patch("/{id}/read", response_model=NotificationPublic)
def mark_notification_read(
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
) -> Any:
    """
    Mark notification as read.
    """
    notification = session.get(Notification, id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    # Check ownership
    if notification.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Mark as read
    notification = crud.mark_notification_as_read(
        session=session, db_notification=notification
    )
    return notification


@router.delete("/{id}")
def delete_notification(
    session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a notification.
    """
    notification = session.get(Notification, id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    # Check ownership
    if notification.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Delete notification
    crud.delete_notification(session=session, db_notification=notification)
    return Message(message="Notification deleted successfully")
