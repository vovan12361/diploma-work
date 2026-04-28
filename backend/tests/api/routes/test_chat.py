import uuid
from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient
from sqlmodel import Session, select

from app import crud
from app.core.config import settings
from app.models import ChatConversation, User, UserCreate, UserRole
from tests.utils.utils import random_email, random_lower_string


def create_mentor_user(*, db: Session) -> User:
    mentor_in = UserCreate(
        email=random_email(),
        password=random_lower_string(),
        full_name="Platform Mentor",
        role=UserRole.MENTOR,
    )
    return crud.create_user(session=db, user_create=mentor_in)


def test_create_direct_conversation_send_and_read_messages(
    client: TestClient,
    db: Session,
    normal_user_token_headers: dict[str, str],
) -> None:
    mentor = create_mentor_user(db=db)

    conversation_response = client.post(
        f"{settings.API_V1_STR}/chat/conversations/direct",
        headers=normal_user_token_headers,
        json={"participant_id": str(mentor.id)},
    )
    assert conversation_response.status_code == 200
    conversation = conversation_response.json()
    assert conversation["participant_id"] == str(mentor.id)
    assert conversation["participant_role"] == UserRole.MENTOR.value

    conversation_id = conversation["id"]

    message_response = client.post(
        f"{settings.API_V1_STR}/chat/conversations/{conversation_id}/messages",
        headers=normal_user_token_headers,
        json={"content": "Hello mentor, can we review sprint goals?"},
    )
    assert message_response.status_code == 200
    message_payload = message_response.json()
    assert message_payload["conversation_id"] == conversation_id
    assert message_payload["content"] == "Hello mentor, can we review sprint goals?"

    list_messages_response = client.get(
        f"{settings.API_V1_STR}/chat/conversations/{conversation_id}/messages",
        headers=normal_user_token_headers,
    )
    assert list_messages_response.status_code == 200
    messages = list_messages_response.json()
    assert messages["count"] >= 1
    assert any(
        item["content"] == "Hello mentor, can we review sprint goals?"
        for item in messages["data"]
    )

    safety_response = client.get(
        f"{settings.API_V1_STR}/chat/conversations/{conversation_id}/safety",
        headers=normal_user_token_headers,
    )
    assert safety_response.status_code == 200
    safety_payload = safety_response.json()
    assert safety_payload["show_general_warning"] is True
    assert safety_payload["show_first_days_warning"] is True


def test_chat_safety_after_three_days(
    client: TestClient,
    db: Session,
    normal_user_token_headers: dict[str, str],
) -> None:
    mentor = create_mentor_user(db=db)

    conversation_response = client.post(
        f"{settings.API_V1_STR}/chat/conversations/direct",
        headers=normal_user_token_headers,
        json={"participant_id": str(mentor.id)},
    )
    assert conversation_response.status_code == 200
    conversation_id = conversation_response.json()["id"]
    conversation_uuid = uuid.UUID(conversation_id)

    conversation = db.get(ChatConversation, conversation_uuid)
    assert conversation
    conversation.created_at = datetime.now(timezone.utc) - timedelta(days=4)
    db.add(conversation)
    db.commit()

    safety_response = client.get(
        f"{settings.API_V1_STR}/chat/conversations/{conversation_id}/safety",
        headers=normal_user_token_headers,
    )
    assert safety_response.status_code == 200
    safety_payload = safety_response.json()
    assert safety_payload["show_general_warning"] is True
    assert safety_payload["show_first_days_warning"] is False
    assert safety_payload["first_days_warning_text"] is None


def test_chat_websocket_receives_message_events(
    client: TestClient,
    db: Session,
    superuser_token_headers: dict[str, str],
    normal_user_token_headers: dict[str, str],
) -> None:
    normal_user = db.exec(select(User).where(User.email == settings.EMAIL_TEST_USER)).first()
    assert normal_user

    conversation_response = client.post(
        f"{settings.API_V1_STR}/chat/conversations/direct",
        headers=superuser_token_headers,
        json={"participant_id": str(normal_user.id)},
    )
    assert conversation_response.status_code == 200
    conversation_id = conversation_response.json()["id"]

    ws_token = normal_user_token_headers["Authorization"].split(" ", maxsplit=1)[1]

    with client.websocket_connect(
        f"{settings.API_V1_STR}/chat/ws/{conversation_id}?token={ws_token}"
    ) as websocket:
        connected_event = websocket.receive_json()
        assert connected_event["type"] == "chat.connected"

        send_response = client.post(
            f"{settings.API_V1_STR}/chat/conversations/{conversation_id}/messages",
            headers=superuser_token_headers,
            json={"content": "Realtime check from superuser"},
        )
        assert send_response.status_code == 200

        message_event = websocket.receive_json()
        assert message_event["type"] == "chat.message"
        assert message_event["payload"]["conversation_id"] == conversation_id
        assert message_event["payload"]["content"] == "Realtime check from superuser"
