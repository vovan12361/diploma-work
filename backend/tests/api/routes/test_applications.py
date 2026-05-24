from fastapi.testclient import TestClient

from app.core.config import settings


def test_create_application(
    client: TestClient,
    superuser_token_headers: dict[str, str],
    normal_user_token_headers: dict[str, str],
) -> None:
    # Superuser creates a project
    project_data = {
        "name": "Application Test Project",
        "description": "Seeking team members",
        "type": "startup",
        "status": "active",
    }
    project_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=project_data,
    )
    project = project_response.json()
    
    # Normal user applies to the project
    application_data = {
        "project_id": project["id"],
        "message": "I would love to join your team!",
        "status": "pending",
    }
    response = client.post(
        f"{settings.API_V1_STR}/applications/",
        headers=normal_user_token_headers,
        json=application_data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["project_id"] == project["id"]
    assert content["message"] == application_data["message"]
    assert content["status"] == "pending"


def test_cannot_apply_to_own_project(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    project_data = {
        "name": "My Own Project",
        "description": "Test",
        "type": "startup",
        "status": "active",
    }
    project_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=project_data,
    )
    project = project_response.json()
    
    # Try to apply to own project
    application_data = {
        "project_id": project["id"],
        "message": "Applying to my own project",
        "status": "pending",
    }
    response = client.post(
        f"{settings.API_V1_STR}/applications/",
        headers=superuser_token_headers,
        json=application_data,
    )
    assert response.status_code == 400


def test_read_my_applications(
    client: TestClient,
    superuser_token_headers: dict[str, str],
    normal_user_token_headers: dict[str, str],
) -> None:
    # Create a project
    project_data = {
        "name": "My Applications Test",
        "description": "Test",
        "type": "startup",
        "status": "active",
    }
    project_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=project_data,
    )
    project = project_response.json()
    
    # Normal user applies
    application_data = {
        "project_id": project["id"],
        "message": "Test application",
        "status": "pending",
    }
    client.post(
        f"{settings.API_V1_STR}/applications/",
        headers=normal_user_token_headers,
        json=application_data,
    )
    
    # Read my applications
    response = client.get(
        f"{settings.API_V1_STR}/applications/",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert "data" in content
    assert "count" in content
    assert content["count"] >= 1


def test_read_project_applications(
    client: TestClient,
    superuser_token_headers: dict[str, str],
    normal_user_token_headers: dict[str, str],
) -> None:
    # Create a project
    project_data = {
        "name": "Project Applications Test",
        "description": "Test",
        "type": "startup",
        "status": "active",
    }
    project_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=project_data,
    )
    project = project_response.json()
    
    # Normal user applies
    application_data = {
        "project_id": project["id"],
        "message": "Test application",
        "status": "pending",
    }
    client.post(
        f"{settings.API_V1_STR}/applications/",
        headers=normal_user_token_headers,
        json=application_data,
    )
    
    # Project owner reads applications
    response = client.get(
        f"{settings.API_V1_STR}/applications/project/{project['id']}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] >= 1


def test_accept_application(
    client: TestClient,
    superuser_token_headers: dict[str, str],
    normal_user_token_headers: dict[str, str],
) -> None:
    # Create a project
    project_data = {
        "name": "Accept Application Test",
        "description": "Test",
        "type": "startup",
        "status": "active",
    }
    project_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=project_data,
    )
    project = project_response.json()
    
    # Normal user applies
    application_data = {
        "project_id": project["id"],
        "message": "Please accept me",
        "status": "pending",
    }
    app_response = client.post(
        f"{settings.API_V1_STR}/applications/",
        headers=normal_user_token_headers,
        json=application_data,
    )
    application = app_response.json()
    
    # Project owner accepts application
    update_data = {"status": "accepted"}
    response = client.patch(
        f"{settings.API_V1_STR}/applications/{application['id']}",
        headers=superuser_token_headers,
        json=update_data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["status"] == "accepted"

    team_response = client.get(
        f"{settings.API_V1_STR}/projects/{project['id']}/team/",
        headers=superuser_token_headers,
    )
    assert team_response.status_code == 200
    members = team_response.json()
    assert any(member["user_id"] == application["user_id"] for member in members)
