import uuid

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.core.config import settings


def test_add_team_member(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    # Create a project first
    project_data = {
        "name": "Team Test Project",
        "description": "Test",
        "type": "startup",
        "status": "draft",
    }
    project_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=project_data,
    )
    project = project_response.json()
    
    # Get current user (superuser)
    me_response = client.get(
        f"{settings.API_V1_STR}/users/me",
        headers=superuser_token_headers,
    )
    user = me_response.json()
    
    # Add team member
    response = client.post(
        f"{settings.API_V1_STR}/projects/{project['id']}/team/?user_id={user['id']}&role=founder",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["user_id"] == user["id"]
    assert content["role"] == "founder"


def test_get_team_members(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    project_data = {
        "name": "Team List Test",
        "description": "Test",
        "type": "startup",
        "status": "draft",
    }
    project_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=project_data,
    )
    project = project_response.json()
    
    # Get team members (should be empty)
    response = client.get(
        f"{settings.API_V1_STR}/projects/{project['id']}/team/",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    members = response.json()
    assert isinstance(members, list)


def test_update_team_member_role(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    project_data = {
        "name": "Team Update Test",
        "description": "Test",
        "type": "startup",
        "status": "draft",
    }
    project_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=project_data,
    )
    project = project_response.json()
    
    # Get current user
    me_response = client.get(
        f"{settings.API_V1_STR}/users/me",
        headers=superuser_token_headers,
    )
    user = me_response.json()
    
    # Add member as founder
    client.post(
        f"{settings.API_V1_STR}/projects/{project['id']}/team/?user_id={user['id']}&role=founder",
        headers=superuser_token_headers,
    )
    
    # Update role to co_founder
    response = client.patch(
        f"{settings.API_V1_STR}/projects/{project['id']}/team/{user['id']}?role=co_founder",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["role"] == "co_founder"


def test_remove_team_member(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    project_data = {
        "name": "Team Remove Test",
        "description": "Test",
        "type": "startup",
        "status": "draft",
    }
    project_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=project_data,
    )
    project = project_response.json()
    
    # Get current user
    me_response = client.get(
        f"{settings.API_V1_STR}/users/me",
        headers=superuser_token_headers,
    )
    user = me_response.json()
    
    # Add member
    client.post(
        f"{settings.API_V1_STR}/projects/{project['id']}/team/?user_id={user['id']}&role=member",
        headers=superuser_token_headers,
    )
    
    # Remove member
    response = client.delete(
        f"{settings.API_V1_STR}/projects/{project['id']}/team/{user['id']}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200


def test_add_duplicate_team_member(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    project_data = {
        "name": "Duplicate Test",
        "description": "Test",
        "type": "startup",
        "status": "draft",
    }
    project_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=project_data,
    )
    project = project_response.json()
    
    # Get current user
    me_response = client.get(
        f"{settings.API_V1_STR}/users/me",
        headers=superuser_token_headers,
    )
    user = me_response.json()
    
    # Add member first time
    client.post(
        f"{settings.API_V1_STR}/projects/{project['id']}/team/?user_id={user['id']}&role=member",
        headers=superuser_token_headers,
    )
    
    # Try to add same member again
    response = client.post(
        f"{settings.API_V1_STR}/projects/{project['id']}/team/?user_id={user['id']}&role=member",
        headers=superuser_token_headers,
    )
    assert response.status_code == 400  # Should fail
