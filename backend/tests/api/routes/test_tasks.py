import uuid

from fastapi.testclient import TestClient

from app.core.config import settings


def test_create_task(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project first
    project_data = {
        "name": "Task Test Project",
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
    
    # Create a task
    task_data = {
        "title": "Implement login feature",
        "description": "Add JWT authentication",
        "status": "backlog",
        "priority": "high",
        "project_id": project["id"],
        "labels": ["backend", "security"],
    }
    response = client.post(
        f"{settings.API_V1_STR}/tasks/",
        headers=superuser_token_headers,
        json=task_data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["title"] == task_data["title"]
    assert content["status"] == task_data["status"]
    assert content["priority"] == task_data["priority"]


def test_read_tasks_by_project(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    project_data = {
        "name": "Tasks Read Test",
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
    
    # Create tasks
    for i in range(3):
        task_data = {
            "title": f"Task {i+1}",
            "description": "Test task",
            "status": "backlog",
            "priority": "medium",
            "project_id": project["id"],
        }
        client.post(
            f"{settings.API_V1_STR}/tasks/",
            headers=superuser_token_headers,
            json=task_data,
        )
    
    # Read tasks for project
    response = client.get(
        f"{settings.API_V1_STR}/tasks/?project_id={project['id']}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] >= 3


def test_update_task_status(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    project_data = {
        "name": "Task Update Test",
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
    
    # Create a task
    task_data = {
        "title": "Update Status Test",
        "description": "Test",
        "status": "backlog",
        "priority": "medium",
        "project_id": project["id"],
    }
    task_response = client.post(
        f"{settings.API_V1_STR}/tasks/",
        headers=superuser_token_headers,
        json=task_data,
    )
    task = task_response.json()
    
    # Update task status (simulate drag-and-drop in Kanban)
    update_data = {"status": "in_progress"}
    response = client.patch(
        f"{settings.API_V1_STR}/tasks/{task['id']}",
        headers=superuser_token_headers,
        json=update_data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["status"] == "in_progress"


def test_update_task_status_done(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    project_data = {
        "name": "Task Done Test",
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

    # Create a task
    task_data = {
        "title": "Done Status Test",
        "description": "Test",
        "status": "backlog",
        "priority": "medium",
        "project_id": project["id"],
    }
    task_response = client.post(
        f"{settings.API_V1_STR}/tasks/",
        headers=superuser_token_headers,
        json=task_data,
    )
    task = task_response.json()

    # Update task status to done
    update_data = {"status": "done"}
    response = client.patch(
        f"{settings.API_V1_STR}/tasks/{task['id']}",
        headers=superuser_token_headers,
        json=update_data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["status"] == "done"


def test_assign_task(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    project_data = {
        "name": "Task Assign Test",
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
    
    # Get current user
    me_response = client.get(
        f"{settings.API_V1_STR}/users/me",
        headers=superuser_token_headers,
    )
    user = me_response.json()
    
    # Create a task
    task_data = {
        "title": "Assign Test",
        "description": "Test",
        "status": "backlog",
        "priority": "medium",
        "project_id": project["id"],
    }
    task_response = client.post(
        f"{settings.API_V1_STR}/tasks/",
        headers=superuser_token_headers,
        json=task_data,
    )
    task = task_response.json()
    
    # Assign task to user
    update_data = {"assignee_id": user["id"]}
    response = client.patch(
        f"{settings.API_V1_STR}/tasks/{task['id']}",
        headers=superuser_token_headers,
        json=update_data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["assignee_id"] == user["id"]


def test_delete_task(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    # Create a project
    project_data = {
        "name": "Task Delete Test",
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
    
    # Create a task
    task_data = {
        "title": "Delete Test",
        "description": "Will be deleted",
        "status": "backlog",
        "priority": "low",
        "project_id": project["id"],
    }
    task_response = client.post(
        f"{settings.API_V1_STR}/tasks/",
        headers=superuser_token_headers,
        json=task_data,
    )
    task = task_response.json()
    
    # Delete task
    response = client.delete(
        f"{settings.API_V1_STR}/tasks/{task['id']}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    
    # Verify deletion
    get_response = client.get(
        f"{settings.API_V1_STR}/tasks/{task['id']}",
        headers=superuser_token_headers,
    )
    assert get_response.status_code == 404


def test_read_my_tasks(
    client: TestClient, normal_user_token_headers: dict[str, str]
) -> None:
    # Normal user reads their assigned tasks
    response = client.get(
        f"{settings.API_V1_STR}/tasks/",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert "data" in content
    assert "count" in content
