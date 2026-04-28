import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { ScrollArea } from "../components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import {
  MoreVertical,
  Paperclip,
  Search,
  Send,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";

type ConversationSource = "mock" | "api";

interface ChatConversationView {
  id: string;
  name: string;
  role: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
  source: ConversationSource;
  participantId?: string;
}

interface ChatMessageView {
  id: string;
  sender: string;
  text: string;
  time: string;
  isMine: boolean;
}

interface ChatApiConversation {
  id: string;
  participant_id: string;
  participant_name: string;
  participant_role: string;
  created_at: string | null;
  last_message_preview: string | null;
  last_message_at: string | null;
}

interface ChatApiConversationsResponse {
  data: ChatApiConversation[];
  count: number;
}

interface ChatApiMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name: string;
  content: string;
  created_at: string | null;
}

interface ChatApiMessagesResponse {
  data: ChatApiMessage[];
  count: number;
}

interface ChatSafetyResponse {
  show_general_warning: boolean;
  show_first_days_warning: boolean;
  first_days_window_days: number;
  conversation_started_at: string;
  days_since_start: number;
  general_warning_text: string;
  first_days_warning_text: string | null;
}

interface ChatSafetyView {
  generalWarningText: string;
  showFirstDaysWarning: boolean;
  firstDaysWarningText: string | null;
  firstDaysWindowDays: number;
}

interface SearchUser {
  id: string;
  full_name?: string | null;
  email: string;
  role: string;
}

interface SearchUsersResponse {
  data: SearchUser[];
  count: number;
}

interface TeamInvitePublic {
  id: string;
  project_id: string;
  inviter_id: string;
  invitee_id: string;
  role: string;
  status: "pending" | "accepted" | "rejected";
  message: string | null;
  created_at: string | null;
  updated_at: string | null;
}

interface ProjectsResponse {
  data: Array<{ id: string; name: string }>;
  count: number;
}

interface ChatMessageEvent {
  type: string;
  payload?: ChatApiMessage;
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1";

const DEFAULT_SAFETY: ChatSafetyView = {
  generalWarningText:
    "Не переводите общение во внешние мессенджеры и не отправляйте в чате пароли, платежные данные или личные документы.",
  showFirstDaysWarning: true,
  firstDaysWarningText:
    "Первые 3 дня общения: проверяйте личность собеседника и обсуждайте задачи только внутри платформы.",
  firstDaysWindowDays: 3,
};

const mockConversations = [
  {
    id: "mock-1",
    name: "Алексей Петров",
    role: "Student Developer",
    lastMessage: "Готов приступить к работе над новыми фичами",
    time: "10:45",
    unread: 2,
    online: true,
    source: "mock" as const,
  },
  {
    id: "mock-2",
    name: "Мария Сидорова",
    role: "Project Lead",
    lastMessage: "Можем обсудить детали проекта?",
    time: "Вчера",
    unread: 0,
    online: false,
    source: "mock" as const,
  },
  {
    id: "mock-3",
    name: "Команда E-commerce",
    role: "Команда стартапа",
    lastMessage: "Иван: Деплой прошел успешно 🎉",
    time: "15:20",
    unread: 5,
    online: true,
    source: "mock" as const,
  },
  {
    id: "mock-4",
    name: "Дмитрий Новиков",
    role: "Company Contact",
    lastMessage: "CI/CD настроен, можно тестировать",
    time: "Вчера",
    unread: 0,
    online: true,
    source: "mock" as const,
  },
] satisfies ChatConversationView[];

const mockMessages = [
  {
    id: "mock-msg-1",
    sender: "Алексей Петров",
    text: "Привет! Посмотрел ваш проект, выглядит интересно",
    time: "10:30",
    isMine: false,
  },
  {
    id: "mock-msg-2",
    sender: "Вы",
    text: "Здравствуйте! Рад, что вас заинтересовал проект. Готовы обсудить детали?",
    time: "10:35",
    isMine: true,
  },
  {
    id: "mock-msg-3",
    sender: "Алексей Петров",
    text: "Да, конечно! Какой стек используется?",
    time: "10:37",
    isMine: false,
  },
  {
    id: "mock-msg-4",
    sender: "Вы",
    text: "React + TypeScript на фронте, Node.js + PostgreSQL на бэкенде. Также используем Docker для контейнеризации",
    time: "10:40",
    isMine: true,
  },
  {
    id: "mock-msg-5",
    sender: "Алексей Петров",
    text: "Отлично! Работал со всем этим стеком. Готов приступить к работе над новыми фичами",
    time: "10:45",
    isMine: false,
  },
] satisfies ChatMessageView[];

function getStoredToken(): string | null {
  return localStorage.getItem("access_token") ?? localStorage.getItem("token");
}

function formatRole(role: string): string {
  if (role === "mentor") {
    return "Mentor";
  }
  if (role === "company") {
    return "Company";
  }
  if (role === "student") {
    return "Student";
  }
  return role;
}

function formatTime(dateValue: string | null): string {
  if (!dateValue) {
    return "";
  }
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function decodeUserIdFromToken(token: string | null): string | null {
  if (!token) {
    return null;
  }
  const parts = token.split(".");
  if (parts.length < 2) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { sub?: string };
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

async function apiRequest<T>(
  path: string,
  token: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

function buildWsUrl(conversationId: string, token: string): string {
  const wsUrl = new URL(API_BASE_URL);
  wsUrl.protocol = wsUrl.protocol === "https:" ? "wss:" : "ws:";
  wsUrl.pathname = `${wsUrl.pathname.replace(/\/$/, "")}/chat/ws/${conversationId}`;
  wsUrl.searchParams.set("token", token);
  return wsUrl.toString();
}

function mapApiConversation(
  conversation: ChatApiConversation,
): ChatConversationView {
  return {
    id: conversation.id,
    name: conversation.participant_name,
    role: formatRole(conversation.participant_role),
    lastMessage: conversation.last_message_preview ?? "Нет сообщений",
    time: formatTime(conversation.last_message_at ?? conversation.created_at) || "",
    unread: 0,
    online: false,
    source: "api",
    participantId: conversation.participant_id,
  };
}

function mapApiMessage(
  message: ChatApiMessage,
  currentUserId: string | null,
): ChatMessageView {
  return {
    id: message.id,
    sender: message.sender_name,
    text: message.content,
    time: formatTime(message.created_at),
    isMine: Boolean(currentUserId && message.sender_id === currentUserId),
  };
}

export function MessagesPage() {
  const [authToken] = useState<string | null>(() => getStoredToken());
  const currentUserId = useMemo(() => decodeUserIdFromToken(authToken), [authToken]);

  const [conversations, setConversations] =
    useState<ChatConversationView[]>(mockConversations);
  const [selectedChatId, setSelectedChatId] = useState<string>(mockConversations[0].id);
  const [messages, setMessages] = useState<ChatMessageView[]>(mockMessages);
  const [safetyInfo, setSafetyInfo] = useState<ChatSafetyView>(DEFAULT_SAFETY);
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [userSearchResults, setUserSearchResults] = useState<SearchUser[]>([]);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);
  const [isCreatingChat, setIsCreatingChat] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [inviteProjects, setInviteProjects] = useState<Array<{ id: string; name: string }>>([]);
  const [inviteProjectId, setInviteProjectId] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [inviteMessage, setInviteMessage] = useState("");
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [inviteDetails, setInviteDetails] = useState<Record<string, TeamInvitePublic>>({});
  const [inviteLoading, setInviteLoading] = useState<Record<string, boolean>>({});

  const selectedChat = useMemo(
    () => conversations.find((conversation) => conversation.id === selectedChatId) ?? null,
    [conversations, selectedChatId],
  );

  const filteredConversations = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (!normalizedQuery) {
      return conversations;
    }

    return conversations.filter((conversation) => {
      return (
        conversation.name.toLowerCase().includes(normalizedQuery) ||
        conversation.lastMessage.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [conversations, searchQuery]);

  const inviteTagRegex = /\[INVITE:([a-f0-9-]+)\]/i;
  const parseInviteMessage = (text: string) => {
    const match = text.match(inviteTagRegex);
    if (!match) {
      return null;
    }
    const inviteId = match[1];
    const cleanedText = text.replace(match[0], "").trim();
    return { inviteId, cleanedText };
  };

  useEffect(() => {
    if (!authToken) {
      setUserSearchResults([]);
      return;
    }

    const query = searchQuery.trim();
    if (query.length < 2) {
      setUserSearchResults([]);
      return;
    }

    let cancelled = false;
    setIsSearchingUsers(true);

    apiRequest<SearchUsersResponse>(
      `/search/users?keyword=${encodeURIComponent(query)}&limit=5`,
      authToken,
    )
      .then((response) => {
        if (cancelled) {
          return;
        }
        const filtered = response.data.filter((user) => user.id !== currentUserId);
        setUserSearchResults(filtered);
      })
      .catch(() => {
        if (!cancelled) {
          setUserSearchResults([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsSearchingUsers(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authToken, searchQuery, currentUserId]);

  useEffect(() => {
    if (!authToken || !showInviteDialog || !currentUserId) {
      return;
    }
    if (inviteProjects.length > 0) {
      return;
    }
    let cancelled = false;
    setIsLoadingProjects(true);
    apiRequest<ProjectsResponse>(`/projects?owner_id=${currentUserId}&limit=50`, authToken)
      .then((response) => {
        if (cancelled) {
          return;
        }
        setInviteProjects(response.data);
        if (response.data.length && !inviteProjectId) {
          setInviteProjectId(response.data[0].id);
          setInviteMessage(`Приглашаю тебя в проект «${response.data[0].name}».`);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setInviteProjects([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingProjects(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [authToken, showInviteDialog, currentUserId, inviteProjects.length, inviteProjectId]);

  useEffect(() => {
    if (!authToken) {
      setConversations(mockConversations);
      setSelectedChatId(mockConversations[0].id);
      setMessages(mockMessages);
      setSafetyInfo(DEFAULT_SAFETY);
      return;
    }

    let cancelled = false;

    const loadConversations = async () => {
      setIsLoading(true);
      setChatError(null);

      try {
        const response = await apiRequest<ChatApiConversationsResponse>(
          "/chat/conversations",
          authToken,
        );
        if (cancelled) {
          return;
        }

        const mappedConversations = response.data.map(mapApiConversation);
        if (!mappedConversations.length) {
          setConversations([]);
          setSelectedChatId("");
          setMessages([]);
          setSafetyInfo(DEFAULT_SAFETY);
          return;
        }

        setConversations(mappedConversations);
        setSelectedChatId((current) => {
          if (current && mappedConversations.some((conversation) => conversation.id === current)) {
            return current;
          }
          return mappedConversations[0].id;
        });
      } catch {
        if (!cancelled) {
          setChatError(
            "Не удалось загрузить чат с сервера. Показан локальный демонстрационный режим.",
          );
          setConversations(mockConversations);
          setSelectedChatId(mockConversations[0].id);
          setMessages(mockMessages);
          setSafetyInfo(DEFAULT_SAFETY);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadConversations();

    return () => {
      cancelled = true;
    };
  }, [authToken]);

  useEffect(() => {
    if (!selectedChat) {
      return;
    }

    if (!authToken || selectedChat.source === "mock") {
      setMessages(mockMessages);
      setSafetyInfo(DEFAULT_SAFETY);
      return;
    }

    let cancelled = false;

  const loadMessagesAndSafety = async () => {
      try {
        const [messagesResponse, safetyResponse] = await Promise.all([
          apiRequest<ChatApiMessagesResponse>(
            `/chat/conversations/${selectedChat.id}/messages`,
            authToken,
          ),
          apiRequest<ChatSafetyResponse>(
            `/chat/conversations/${selectedChat.id}/safety`,
            authToken,
          ),
        ]);

        if (cancelled) {
          return;
        }

        setMessages(
          messagesResponse.data.map((message) =>
            mapApiMessage(message, currentUserId),
          ),
        );
        setSafetyInfo({
          generalWarningText: safetyResponse.general_warning_text,
          showFirstDaysWarning: safetyResponse.show_first_days_warning,
          firstDaysWarningText: safetyResponse.first_days_warning_text,
          firstDaysWindowDays: safetyResponse.first_days_window_days,
        });
      } catch {
        if (!cancelled) {
          setChatError("Ошибка загрузки сообщений. Попробуйте обновить страницу.");
        }
      }
    };

    void loadMessagesAndSafety();

    return () => {
      cancelled = true;
    };
  }, [authToken, currentUserId, selectedChat]);

  useEffect(() => {
    if (!authToken || messages.length === 0) {
      return;
    }
    const inviteIds = messages
      .map((message) => parseInviteMessage(message.text))
      .filter((invite) => invite?.inviteId)
      .map((invite) => invite?.inviteId as string);

    inviteIds.forEach((inviteId) => {
      if (inviteDetails[inviteId] || inviteLoading[inviteId]) {
        return;
      }
      setInviteLoading((prev) => ({ ...prev, [inviteId]: true }));
      apiRequest<TeamInvitePublic>(`/invites/${inviteId}`, authToken)
        .then((invite) => {
          setInviteDetails((prev) => ({ ...prev, [inviteId]: invite }));
        })
        .catch(() => {
          setInviteDetails((prev) => ({ ...prev, [inviteId]: undefined as any }));
        })
        .finally(() => {
          setInviteLoading((prev) => ({ ...prev, [inviteId]: false }));
        });
    });
  }, [authToken, messages, inviteDetails, inviteLoading]);

  useEffect(() => {
    if (!authToken || !selectedChat || selectedChat.source !== "api") {
      return;
    }

    const socket = new WebSocket(buildWsUrl(selectedChat.id, authToken));
    const heartbeat = window.setInterval(() => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "ping" }));
      }
    }, 25000);

    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as ChatMessageEvent;
        if (payload.type !== "chat.message" || !payload.payload) {
          return;
        }

        const mappedMessage = mapApiMessage(payload.payload, currentUserId);
        setMessages((currentMessages) => {
          if (currentMessages.some((message) => message.id === mappedMessage.id)) {
            return currentMessages;
          }
          return [...currentMessages, mappedMessage];
        });

        setConversations((currentConversations) => {
          return currentConversations.map((conversation) => {
            if (conversation.id !== selectedChat.id) {
              return conversation;
            }
            return {
              ...conversation,
              lastMessage: mappedMessage.text,
              time: mappedMessage.time,
            };
          });
        });
      } catch {
        // Ignore malformed websocket payloads.
      }
    };

    return () => {
      window.clearInterval(heartbeat);
      socket.close();
    };
  }, [authToken, currentUserId, selectedChat]);

  const handleSendMessage = async () => {
    const content = messageText.trim();
    if (!content || !selectedChat) {
      return;
    }

    if (!authToken || selectedChat.source === "mock") {
      const localMessage: ChatMessageView = {
        id: `local-${Date.now()}`,
        sender: "Вы",
        text: content,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        isMine: true,
      };
      setMessages((currentMessages) => [...currentMessages, localMessage]);
      setMessageText("");
      return;
    }

    try {
      const sentMessage = await apiRequest<ChatApiMessage>(
        `/chat/conversations/${selectedChat.id}/messages`,
        authToken,
        {
          method: "POST",
          body: JSON.stringify({ content }),
        },
      );
      const mappedMessage = mapApiMessage(sentMessage, currentUserId);

      setMessages((currentMessages) => {
        if (currentMessages.some((message) => message.id === mappedMessage.id)) {
          return currentMessages;
        }
        return [...currentMessages, mappedMessage];
      });
      setConversations((currentConversations) => {
        return currentConversations.map((conversation) => {
          if (conversation.id !== selectedChat.id) {
            return conversation;
          }
          return {
            ...conversation,
            lastMessage: mappedMessage.text,
            time: mappedMessage.time,
          };
        });
      });
      setMessageText("");
    } catch {
      setChatError("Не удалось отправить сообщение. Проверьте подключение.");
    }
  };

  const handleSendInvite = async () => {
    if (!authToken || !selectedChat?.participantId || !inviteProjectId) {
      return;
    }
    setChatError(null);
    try {
      const invite = await apiRequest<TeamInvitePublic>(
        `/projects/${inviteProjectId}/invites`,
        authToken,
        {
          method: "POST",
          body: JSON.stringify({
            invitee_id: selectedChat.participantId,
            role: inviteRole,
            message: inviteMessage,
          }),
        },
      );
      const inviteTag = `[INVITE:${invite.id}]`;
      const content = `${inviteTag} ${inviteMessage}`;
      const sentMessage = await apiRequest<ChatApiMessage>(
        `/chat/conversations/${selectedChat.id}/messages`,
        authToken,
        {
          method: "POST",
          body: JSON.stringify({ content }),
        },
      );
      const mappedMessage = mapApiMessage(sentMessage, currentUserId);
      setMessages((currentMessages) => [...currentMessages, mappedMessage]);
      setConversations((currentConversations) => {
        return currentConversations.map((conversation) => {
          if (conversation.id !== selectedChat.id) {
            return conversation;
          }
          return {
            ...conversation,
            lastMessage: mappedMessage.text,
            time: mappedMessage.time,
          };
        });
      });
      setShowInviteDialog(false);
      setInviteMessage("");
      setInviteRole("member");
    } catch {
      setChatError("Не удалось отправить приглашение.");
    }
  };

  const handleInviteResponse = async (inviteId: string, status: "accepted" | "rejected") => {
    if (!authToken) {
      return;
    }
    try {
      const updatedInvite = await apiRequest<TeamInvitePublic>(
        `/invites/${inviteId}`,
        authToken,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );
      setInviteDetails((prev) => ({ ...prev, [inviteId]: updatedInvite }));
    } catch {
      setChatError("Не удалось обновить приглашение.");
    }
  };

  const handleCancelInvite = async (inviteId: string) => {
    if (!authToken) {
      return;
    }
    try {
      await apiRequest(`/invites/${inviteId}`, authToken, { method: "DELETE" });
      setInviteDetails((prev) => {
        const next = { ...prev };
        if (next[inviteId]) {
          next[inviteId] = { ...next[inviteId], status: "rejected" };
        }
        return next;
      });
    } catch {
      setChatError("Не удалось отозвать приглашение.");
    }
  };

  const handleStartConversation = async (user: SearchUser) => {
    if (!authToken) {
      return;
    }

    setChatError(null);
    setIsCreatingChat(true);

    try {
      const conversation = await apiRequest<ChatApiConversation>(
        "/chat/conversations/direct",
        authToken,
        {
          method: "POST",
          body: JSON.stringify({ participant_id: user.id }),
        },
      );
      const mappedConversation = mapApiConversation(conversation);
      setConversations((prev) => {
        if (prev.some((item) => item.id === mappedConversation.id)) {
          return prev;
        }
        return [mappedConversation, ...prev];
      });
      setSelectedChatId(mappedConversation.id);
      setUserSearchResults([]);
      setSearchQuery("");
    } catch {
      setChatError("Не удалось создать чат. Попробуйте позже.");
    } finally {
      setIsCreatingChat(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Conversations List */}
      <div className="w-80 border-r border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <h2 className="text-xl font-bold mb-3">Сообщения</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Поиск..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {authToken && searchQuery.trim().length >= 2 && (
            <div className="mt-3 space-y-2">
              {isSearchingUsers ? (
                <p className="text-xs text-muted-foreground">Поиск пользователей...</p>
              ) : userSearchResults.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs uppercase text-muted-foreground">Пользователи</p>
                  {userSearchResults.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => handleStartConversation(user)}
                      className="w-full flex items-center justify-between rounded-lg border border-border px-3 py-2 text-left hover:bg-muted/50 transition-colors"
                      disabled={isCreatingChat}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {user.full_name || user.email}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {user.role}
                        </p>
                      </div>
                      <span className="text-xs text-indigo-600">
                        {isCreatingChat ? "..." : "Начать чат"}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Пользователи не найдены.</p>
              )}
            </div>
          )}
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2">
            {isLoading && (
              <p className="px-3 py-2 text-sm text-muted-foreground">Загрузка чатов...</p>
            )}
            {filteredConversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setSelectedChatId(conv.id)}
                className={`w-full p-3 rounded-lg text-left transition-colors mb-1 ${
                  selectedChat?.id === conv.id
                    ? "bg-muted border border-border"
                    : "hover:bg-muted/50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="relative">
                    <Avatar>
                      <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                        {conv.name.substring(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    {conv.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm truncate">
                        {conv.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {conv.time}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm truncate text-muted-foreground">
                        {conv.lastMessage}
                      </p>
                      {conv.unread > 0 && (
                        <Badge className="ml-2 bg-indigo-600 text-xs h-5 min-w-5 flex items-center justify-center">
                          {conv.unread}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            ))}
            {!isLoading && !filteredConversations.length && (
              <p className="px-3 py-2 text-sm text-muted-foreground">
                Чаты не найдены.
              </p>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-background">
        {/* Chat Header */}
        <div className="h-16 border-b border-border bg-card px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                {(selectedChat?.name ?? "--").substring(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">{selectedChat?.name ?? "Выберите чат"}</h3>
              <p className="text-sm text-muted-foreground">{selectedChat?.role ?? ""}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowInviteDialog(true)}
              disabled={!selectedChat?.participantId}
            >
              Пригласить в проект
            </Button>
            <Button variant="ghost" size="icon">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="border-b border-border bg-card/60 px-6 py-3 space-y-2">
          <Alert>
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>Внимание к безопасности</AlertTitle>
            <AlertDescription>{safetyInfo.generalWarningText}</AlertDescription>
          </Alert>
          {safetyInfo.showFirstDaysWarning && safetyInfo.firstDaysWarningText && (
            <Alert variant="destructive">
              <TriangleAlert className="h-4 w-4" />
              <AlertTitle>
                Усиленная проверка в первые {safetyInfo.firstDaysWindowDays} дня
              </AlertTitle>
              <AlertDescription>{safetyInfo.firstDaysWarningText}</AlertDescription>
            </Alert>
          )}
          {chatError && (
            <p className="text-xs text-muted-foreground">{chatError}</p>
          )}
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-6">
          <div className="space-y-4 max-w-4xl mx-auto">
            {messages.map((message) => {
              const inviteMeta = parseInviteMessage(message.text);
              const invite = inviteMeta ? inviteDetails[inviteMeta.inviteId] : undefined;
              const cleanedText = inviteMeta?.cleanedText || message.text;
              const isInviteMessage = Boolean(inviteMeta);
              const isInvitee = invite?.invitee_id === currentUserId;
              const isInviter = invite?.inviter_id === currentUserId;
              const isPending = invite?.status === "pending";

              return (
              <div
                key={message.id}
                className={`flex ${message.isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-md rounded-lg p-4 ${
                    message.isMine
                      ? "bg-indigo-600 text-white"
                      : "bg-card border border-border"
                  }`}
                >
                  {!message.isMine && (
                    <p className="text-xs font-semibold mb-1 text-muted-foreground">
                      {message.sender}
                    </p>
                  )}
                  {isInviteMessage ? (
                    <div className="space-y-3">
                      <p className="text-sm">{cleanedText}</p>
                      {invite && (
                        <div className="flex flex-col gap-2">
                          {isPending ? (
                            isInvitee ? (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  className="flex-1"
                                  onClick={() => handleInviteResponse(invite.id, "accepted")}
                                >
                                  Принять
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="flex-1"
                                  onClick={() => handleInviteResponse(invite.id, "rejected")}
                                >
                                  Отказаться
                                </Button>
                              </div>
                            ) : isInviter ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCancelInvite(invite.id)}
                              >
                                Отозвать приглашение
                              </Button>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                Ожидает ответа
                              </span>
                            )
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              {invite.status === "accepted" ? "Приглашение принято" : "Приглашение отклонено"}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm">{message.text}</p>
                  )}
                  <p
                    className={`text-xs mt-2 ${
                      message.isMine 
                        ? "text-indigo-200" 
                        : "text-muted-foreground"
                    }`}
                  >
                    {message.time}
                  </p>
                </div>
              </div>
            )})}
            {!messages.length && (
              <p className="text-sm text-muted-foreground text-center py-8">
                Сообщений пока нет. Начните диалог первым.
              </p>
            )}
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="border-t border-border bg-card p-4">
          <div className="max-w-4xl mx-auto flex gap-3">
            <Button variant="outline" size="icon">
              <Paperclip className="w-5 h-5" />
            </Button>
            <Textarea
              placeholder="Введите сообщение..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSendMessage();
                }
              }}
              className="resize-none"
              rows={1}
              disabled={!selectedChat}
            />
            <Button 
              onClick={() => {
                void handleSendMessage();
              }}
              disabled={!messageText.trim() || !selectedChat}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {showInviteDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/70"
              onClick={() => setShowInviteDialog(false)}
            />
            <div className="relative z-50 w-full max-w-lg rounded-lg border border-border bg-card p-6 space-y-4">
              <div>
                <h3 className="text-lg font-semibold">Пригласить в проект</h3>
                <p className="text-sm text-muted-foreground">
                  Выберите проект и отправьте приглашение в чат.
                </p>
              </div>
              {isLoadingProjects ? (
                <p className="text-sm text-muted-foreground">Загрузка проектов...</p>
              ) : inviteProjects.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  У вас пока нет проектов для приглашения.
                </p>
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Проект</label>
                    <select
                      className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                      value={inviteProjectId}
                      onChange={(event) => {
                        const nextId = event.target.value;
                        setInviteProjectId(nextId);
                        const project = inviteProjects.find((item) => item.id === nextId);
                        if (project) {
                          setInviteMessage(`Приглашаю тебя в проект «${project.name}».`);
                        }
                      }}
                    >
                      {inviteProjects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Роль</label>
                    <select
                      className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                      value={inviteRole}
                      onChange={(event) => setInviteRole(event.target.value)}
                    >
                      <option value="member">Участник</option>
                      <option value="co_founder">Сооснователь</option>
                      <option value="advisor">Советник</option>
                      <option value="mentor">Ментор</option>
                      <option value="part_time">Part-time</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Сообщение</label>
                    <Textarea
                      rows={3}
                      value={inviteMessage}
                      onChange={(event) => setInviteMessage(event.target.value)}
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button className="flex-1" onClick={() => void handleSendInvite()}>
                      Отправить
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setShowInviteDialog(false)}
                    >
                      Отмена
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
