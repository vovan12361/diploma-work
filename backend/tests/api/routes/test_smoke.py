from fastapi.testclient import TestClient

from app.core.config import settings
from tests.utils.utils import random_email, random_lower_string


def test_smoke_register_login_create_project(client: TestClient) -> None:
    email = random_email()
    password = random_lower_string()

    signup_data = {
        "email": email,
        "password": password,
        "full_name": "Smoke User",
    }
    signup_response = client.post(
        f"{settings.API_V1_STR}/users/signup",
        json=signup_data,
    )
    assert signup_response.status_code == 200

    login_data = {"username": email, "password": password}
    login_response = client.post(
        f"{settings.API_V1_STR}/login/access-token",
        data=login_data,
    )
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    project_data = {
        "name": "Smoke Project",
        "description": "Smoke test project",
        "type": "startup",
        "status": "draft",
    }
    project_response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=headers,
        json=project_data,
    )
    assert project_response.status_code == 200
