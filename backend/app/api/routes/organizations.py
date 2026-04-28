import uuid
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    Message,
    Organization,
    OrganizationCreate,
    OrganizationPublic,
    OrganizationsPublic,
    OrganizationUpdate,
)
import app.crud as crud

router = APIRouter(prefix="/organizations", tags=["organizations"])


@router.post("/", response_model=OrganizationPublic)
def create_organization(
    *, session: SessionDep, current_user: CurrentUser, organization_in: OrganizationCreate
) -> Any:
    """
    Create a new organization (company profile).
    """
    organization = crud.create_organization(
        session=session, organization_in=organization_in, owner_id=current_user.id
    )
    return organization


@router.get("/", response_model=OrganizationsPublic)
def read_organizations(
    session: SessionDep,
    current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Get all organizations.
    
    Returns all organizations (public directory).
    """
    # Build count statement
    count_statement = select(func.count()).select_from(Organization)
    count = session.exec(count_statement).one()
    
    # Get organizations
    organizations = crud.get_organizations(session=session, skip=skip, limit=limit)
    
    return OrganizationsPublic(data=organizations, count=count)


@router.get("/{id}", response_model=OrganizationPublic)
def read_organization(
    session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Any:
    """
    Get organization by ID.
    """
    organization = crud.get_organization(session=session, organization_id=id)
    if not organization:
        raise HTTPException(status_code=404, detail="Organization not found")
    
    return organization


@router.patch("/{id}", response_model=OrganizationPublic)
def update_organization(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    organization_in: OrganizationUpdate,
) -> Any:
    """
    Update an organization.
    
    Permissions: Organization owner or admin
    """
    organization = crud.get_organization(session=session, organization_id=id)
    if not organization:
        raise HTTPException(status_code=404, detail="Organization not found")
    
    # Check permissions
    if not current_user.is_superuser and organization.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Update organization
    organization = crud.update_organization(
        session=session, db_organization=organization, organization_in=organization_in
    )
    return organization


@router.delete("/{id}")
def delete_organization(
    session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete an organization.
    
    Permissions: Organization owner or admin
    """
    organization = crud.get_organization(session=session, organization_id=id)
    if not organization:
        raise HTTPException(status_code=404, detail="Organization not found")
    
    # Check permissions
    if not current_user.is_superuser and organization.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Delete organization
    crud.delete_organization(session=session, db_organization=organization)
    return Message(message="Organization deleted successfully")
