import uuid

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.core.config import settings
from app.models import ProjectType, ProjectStatus, User


def test_create_project(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "name": "Test Startup",
        "description": "A revolutionary idea",
        "type": "startup",
        "status": "draft",
        "budget": "100000",
        "tech_stack": ["Python", "React", "PostgreSQL"],
        "progress": 0,
    }
    response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["name"] == data["name"]
    assert content["description"] == data["description"]
    assert content["type"] == data["type"]
    assert content["status"] == data["status"]
    assert "id" in content
    assert "owner_id" in content


def test_read_projects(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project first
    data = {
        "name": "Test Project",
        "description": "Test",
        "type": "outsource",
        "status": "draft",
    }
    client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=data,
    )
    
    # Read all projects
    response = client.get(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert "data" in content
    assert "count" in content
    assert content["count"] >= 1


def test_read_projects_with_filter(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create startup project
    startup_data = {
        "name": "Startup Filter Test",
        "description": "Test",
        "type": "startup",
        "status": "active",
    }
    client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=startup_data,
    )
    
    # Create outsource project
    outsource_data = {
        "name": "Outsource Filter Test",
        "description": "Test",
        "type": "outsource",
        "status": "active",
    }
    client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=outsource_data,
    )
    
    # Filter by type=startup
    response = client.get(
        f"{settings.API_V1_STR}/projects/?type=startup",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] >= 1
    # All projects should be startups
    for project in content["data"]:
        assert project["type"] == "startup"


def test_read_project(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    data = {
        "name": "Read Test Project",
        "description": "Test",
        "type": "startup",
        "status": "draft",
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=data,
    )
    created_project = create_response.json()
    
    # Read the project
    response = client.get(
        f"{settings.API_V1_STR}/projects/{created_project['id']}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["name"] == data["name"]
    assert content["id"] == created_project["id"]


def test_read_project_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.get(
        f"{settings.API_V1_STR}/projects/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404


def test_update_project(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    data = {
        "name": "Update Test Project",
        "description": "Original description",
        "type": "startup",
        "status": "draft",
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=data,
    )
    created_project = create_response.json()
    
    # Update the project
    update_data = {
        "description": "Updated description",
        "status": "active",
        "progress": 50,
    }
    response = client.patch(
        f"{settings.API_V1_STR}/projects/{created_project['id']}",
        headers=superuser_token_headers,
        json=update_data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["description"] == update_data["description"]
    assert content["status"] == update_data["status"]
    assert content["progress"] == update_data["progress"]
    assert content["name"] == data["name"]  # Unchanged


def test_delete_project(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    data = {
        "name": "Delete Test Project",
        "description": "Will be deleted",
        "type": "startup",
        "status": "draft",
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=data,
    )
    created_project = create_response.json()
    
    # Delete the project
    response = client.delete(
        f"{settings.API_V1_STR}/projects/{created_project['id']}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    
    # Verify it's deleted
    get_response = client.get(
        f"{settings.API_V1_STR}/projects/{created_project['id']}",
        headers=superuser_token_headers,
    )
    assert get_response.status_code == 404


def test_project_ownership(
    client: TestClient, normal_user_token_headers: dict[str, str]
) -> None:
    # Normal user creates a project
    data = {
        "name": "My Startup",
        "description": "My project",
        "type": "startup",
        "status": "draft",
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=normal_user_token_headers,
        json=data,
    )
    assert create_response.status_code == 200
    created_project = create_response.json()
    
    # Normal user can read their own project
    response = client.get(
        f"{settings.API_V1_STR}/projects/{created_project['id']}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 200
    
    # Normal user can update their own project
    update_data = {"description": "Updated by owner"}
    response = client.patch(
        f"{settings.API_V1_STR}/projects/{created_project['id']}",
        headers=normal_user_token_headers,
        json=update_data,
    )
    assert response.status_code == 200
