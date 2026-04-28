import uuid
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from typing import Annotated, Any, TypeAlias

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    WebSocket,
    WebSocketDisconnect,
    status,
)
from sqlalchemy import or_
from sqlmodel import Session, col, func, select

from app.api.deps import CurrentUser, get_db, resolve_user_from_token
from app.core.db import engine
from app.models import (
    ChatConversation,
    ChatConversationCreate,
    ChatConversationPublic,
    ChatConversationsPublic,
    ChatMessage,
    ChatMessageCreate,
    ChatMessagePublic,
    ChatMessagesPublic,
    ChatSafetyInfo,
    User,
)

router = APIRouter(prefix="/chat", tags=["chat"])

ChatSessionDep: TypeAlias = Annotated[Session, Depends(get_db)]

GENERAL_WARNING_TEXT = (
    "Keep communication on the platform and never share payment details, "
    "passwords, or personal documents in chat."
)
FIRST_DAYS_WARNING_TEXT = (
    "Extra caution for the first 3 days: verify identity, avoid external messengers, "
    "and escalate suspicious behavior to platform support."
)


class ChatConnectionManager:
    def __init__(self) -> None:
        self._connections: dict[uuid.UUID, set[WebSocket]] = defaultdict(set)

    async def connect(self, *, conversation_id: uuid.UUID, websocket: WebSocket) -> None:
        await websocket.accept()
        self._connections[conversation_id].add(websocket)

    def disconnect(self, *, conversation_id: uuid.UUID, websocket: WebSocket) -> None:
        connections = self._connections.get(conversation_id)
        if not connections:
            return
        connections.discard(websocket)
        if not connections:
            self._connections.pop(conversation_id, None)

    async def broadcast_message(
        self, *, conversation_id: uuid.UUID, payload: dict[str, Any]
    ) -> None:
        for websocket in list(self._connections.get(conversation_id, set())):
            try:
                await websocket.send_json(payload)
            except Exception:
                self.disconnect(conversation_id=conversation_id, websocket=websocket)


chat_ws_manager = ChatConnectionManager()


def build_direct_key(
    *, current_user_id: uuid.UUID, participant_id: uuid.UUID
) -> tuple[str, uuid.UUID, uuid.UUID]:
    ordered_ids = sorted((str(current_user_id), str(participant_id)))
    participant_a_id = uuid.UUID(ordered_ids[0])
    participant_b_id = uuid.UUID(ordered_ids[1])
    return f"{ordered_ids[0]}:{ordered_ids[1]}", participant_a_id, participant_b_id


def is_conversation_member(*, conversation: ChatConversation, user_id: uuid.UUID) -> bool:
    return user_id in (conversation.participant_a_id, conversation.participant_b_id)


def get_other_participant_id(
    *, conversation: ChatConversation, current_user_id: uuid.UUID
) -> uuid.UUID:
    if conversation.participant_a_id == current_user_id:
        return conversation.participant_b_id
    if conversation.participant_b_id == current_user_id:
        return conversation.participant_a_id
    raise HTTPException(status_code=403, detail="Not enough permissions")


def get_display_name(*, user: User) -> str:
    return user.full_name or user.email


def trim_preview(*, content: str, max_length: int = 96) -> str:
    if len(content) <= max_length:
        return content
    return f"{content[: max_length - 3]}..."


def build_message_public(*, message: ChatMessage, sender: User) -> ChatMessagePublic:
    return ChatMessagePublic(
        id=message.id,
        conversation_id=message.conversation_id,
        sender_id=message.sender_id,
        sender_name=get_display_name(user=sender),
        content=message.content,
        created_at=message.created_at,
    )


def build_conversation_public(
    *, session: Session, conversation: ChatConversation, current_user: User
) -> ChatConversationPublic:
    participant_id = get_other_participant_id(
        conversation=conversation, current_user_id=current_user.id
    )
    participant = session.get(User, participant_id)
    if not participant:
        raise HTTPException(status_code=404, detail="Participant not found")

    last_message_statement = (
        select(ChatMessage)
        .where(ChatMessage.conversation_id == conversation.id)
        .order_by(col(ChatMessage.created_at).desc())
        .limit(1)
    )
    last_message = session.exec(last_message_statement).first()

    return ChatConversationPublic(
        id=conversation.id,
        participant_id=participant.id,
        participant_name=get_display_name(user=participant),
        participant_role=participant.role,
        created_at=conversation.created_at,
        last_message_preview=(
            trim_preview(content=last_message.content) if last_message else None
        ),
        last_message_at=last_message.created_at if last_message else None,
    )


@router.post("/conversations/direct", response_model=ChatConversationPublic)
def create_or_get_direct_conversation(
    *,
    session: ChatSessionDep,
    current_user: CurrentUser,
    payload: ChatConversationCreate,
) -> ChatConversationPublic:
    if payload.participant_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot start a chat with yourself")

    participant = session.get(User, payload.participant_id)
    if not participant:
        raise HTTPException(status_code=404, detail="Participant not found")

    direct_key, participant_a_id, participant_b_id = build_direct_key(
        current_user_id=current_user.id,
        participant_id=payload.participant_id,
    )

    conversation_statement = select(ChatConversation).where(
        ChatConversation.direct_key == direct_key
    )
    conversation = session.exec(conversation_statement).first()

    if conversation is None:
        conversation = ChatConversation(
            direct_key=direct_key,
            participant_a_id=participant_a_id,
            participant_b_id=participant_b_id,
        )
        session.add(conversation)
        session.commit()
        session.refresh(conversation)

    return build_conversation_public(
        session=session, conversation=conversation, current_user=current_user
    )


@router.get("/conversations", response_model=ChatConversationsPublic)
def read_conversations(
    session: ChatSessionDep,
    current_user: CurrentUser,
    skip: int = 0,
    limit: int = 50,
) -> ChatConversationsPublic:
    condition = or_(
        ChatConversation.participant_a_id == current_user.id,
        ChatConversation.participant_b_id == current_user.id,
    )

    count_statement = select(func.count()).select_from(ChatConversation).where(condition)
    count = session.exec(count_statement).one()

    conversation_statement = (
        select(ChatConversation)
        .where(condition)
        .order_by(col(ChatConversation.created_at).desc())
        .offset(skip)
        .limit(limit)
    )
    conversations = session.exec(conversation_statement).all()

    data = [
        build_conversation_public(
            session=session, conversation=conversation, current_user=current_user
        )
        for conversation in conversations
    ]
    return ChatConversationsPublic(data=data, count=count)


@router.get("/conversations/{conversation_id}/messages", response_model=ChatMessagesPublic)
def read_messages(
    *,
    session: ChatSessionDep,
    current_user: CurrentUser,
    conversation_id: uuid.UUID,
    skip: int = 0,
    limit: int = 200,
) -> ChatMessagesPublic:
    conversation = session.get(ChatConversation, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    if not is_conversation_member(conversation=conversation, user_id=current_user.id):
        raise HTTPException(status_code=403, detail="Not enough permissions")

    count_statement = (
        select(func.count())
        .select_from(ChatMessage)
        .where(ChatMessage.conversation_id == conversation_id)
    )
    count = session.exec(count_statement).one()

    messages_statement = (
        select(ChatMessage)
        .where(ChatMessage.conversation_id == conversation_id)
        .order_by(col(ChatMessage.created_at).asc())
        .offset(skip)
        .limit(limit)
    )
    messages = session.exec(messages_statement).all()

    data: list[ChatMessagePublic] = []
    for message in messages:
        sender = session.get(User, message.sender_id)
        if not sender:
            continue
        data.append(build_message_public(message=message, sender=sender))

    return ChatMessagesPublic(data=data, count=count)


@router.post("/conversations/{conversation_id}/messages", response_model=ChatMessagePublic)
async def create_message(
    *,
    session: ChatSessionDep,
    current_user: CurrentUser,
    conversation_id: uuid.UUID,
    message_in: ChatMessageCreate,
) -> ChatMessagePublic:
    conversation = session.get(ChatConversation, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    if not is_conversation_member(conversation=conversation, user_id=current_user.id):
        raise HTTPException(status_code=403, detail="Not enough permissions")

    content = message_in.content.strip()
    if not content:
        raise HTTPException(status_code=400, detail="Message content cannot be empty")

    message = ChatMessage(
        conversation_id=conversation_id,
        sender_id=current_user.id,
        content=content,
    )
    session.add(message)
    session.commit()
    session.refresh(message)

    message_public = build_message_public(message=message, sender=current_user)

    await chat_ws_manager.broadcast_message(
        conversation_id=conversation_id,
        payload={
            "type": "chat.message",
            "payload": message_public.model_dump(mode="json"),
        },
    )

    return message_public


@router.get("/conversations/{conversation_id}/safety", response_model=ChatSafetyInfo)
def read_chat_safety(
    *,
    session: ChatSessionDep,
    current_user: CurrentUser,
    conversation_id: uuid.UUID,
) -> ChatSafetyInfo:
    conversation = session.get(ChatConversation, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    if not is_conversation_member(conversation=conversation, user_id=current_user.id):
        raise HTTPException(status_code=403, detail="Not enough permissions")

    conversation_started_at = conversation.created_at or datetime.now(timezone.utc)
    now = datetime.now(timezone.utc)
    days_since_start = max((now - conversation_started_at).days, 0)
    show_first_days_warning = now < conversation_started_at + timedelta(days=3)

    return ChatSafetyInfo(
        show_first_days_warning=show_first_days_warning,
        conversation_started_at=conversation_started_at,
        days_since_start=days_since_start,
        general_warning_text=GENERAL_WARNING_TEXT,
        first_days_warning_text=(
            FIRST_DAYS_WARNING_TEXT if show_first_days_warning else None
        ),
    )


@router.websocket("/ws/{conversation_id}")
async def chat_websocket(websocket: WebSocket, conversation_id: uuid.UUID) -> None:
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    with Session(engine) as session:
        try:
            current_user = resolve_user_from_token(session=session, token=token)
        except HTTPException:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
            return

        conversation = session.get(ChatConversation, conversation_id)
        if not conversation:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
            return
        if not is_conversation_member(conversation=conversation, user_id=current_user.id):
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
            return

    await chat_ws_manager.connect(conversation_id=conversation_id, websocket=websocket)
    await websocket.send_json({"type": "chat.connected", "conversation_id": str(conversation_id)})

    try:
        while True:
            payload = await websocket.receive_json()
            if payload.get("type") == "ping":
                await websocket.send_json({"type": "pong"})
    except WebSocketDisconnect:
        chat_ws_manager.disconnect(conversation_id=conversation_id, websocket=websocket)
