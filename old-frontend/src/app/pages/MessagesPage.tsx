import { useState } from "react";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { ScrollArea } from "../components/ui/scroll-area";
import { Search, Send, Paperclip, MoreVertical } from "lucide-react";

const mockConversations = [
  {
    id: 1,
    name: "Алексей Петров",
    role: "Student Developer",
    lastMessage: "Готов приступить к работе над новыми фичами",
    time: "10:45",
    unread: 2,
    online: true,
  },
  {
    id: 2,
    name: "Мария Сидорова",
    role: "Project Lead",
    lastMessage: "Можем обсудить детали проекта?",
    time: "Вчера",
    unread: 0,
    online: false,
  },
  {
    id: 3,
    name: "Команда E-commerce",
    role: "Команда стартапа",
    lastMessage: "Иван: Деплой прошел успешно 🎉",
    time: "15:20",
    unread: 5,
    online: true,
  },
  {
    id: 4,
    name: "Дмитрий Новиков",
    role: "Company Contact",
    lastMessage: "CI/CD настроен, можно тестировать",
    time: "Вчера",
    unread: 0,
    online: true,
  },
];

const mockMessages = [
  {
    id: 1,
    sender: "Алексей Петров",
    text: "Привет! Посмотрел ваш проект, выглядит интересно",
    time: "10:30",
    isMine: false,
  },
  {
    id: 2,
    sender: "Вы",
    text: "Здравствуйте! Рад, что вас заинтересовал проект. Готовы обсудить детали?",
    time: "10:35",
    isMine: true,
  },
  {
    id: 3,
    sender: "Алексей Петров",
    text: "Да, конечно! Какой стек используется?",
    time: "10:37",
    isMine: false,
  },
  {
    id: 4,
    sender: "Вы",
    text: "React + TypeScript на фронте, Node.js + PostgreSQL на бэкенде. Также используем Docker для контейнеризации",
    time: "10:40",
    isMine: true,
  },
  {
    id: 5,
    sender: "Алексей Петров",
    text: "Отлично! Работал со всем этим стеком. Готов приступить к работе над новыми фичами",
    time: "10:45",
    isMine: false,
  },
];

export function MessagesPage() {
  const [selectedChat, setSelectedChat] = useState(mockConversations[0]);
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSendMessage = () => {
    if (messageText.trim()) {
      // В реальном приложении здесь будет отправка сообщения
      setMessageText("");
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
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2">
            {mockConversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setSelectedChat(conv)}
                className={`w-full p-3 rounded-lg text-left transition-colors mb-1 ${
                  selectedChat.id === conv.id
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
                {selectedChat.name.substring(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">{selectedChat.name}</h3>
              <p className="text-sm text-muted-foreground">{selectedChat.role}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon">
            <MoreVertical className="w-5 h-5" />
          </Button>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-6">
          <div className="space-y-4 max-w-4xl mx-auto">
            {mockMessages.map((message) => (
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
                  <p className="text-sm">{message.text}</p>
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
            ))}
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
                  handleSendMessage();
                }
              }}
              className="resize-none"
              rows={1}
            />
            <Button 
              onClick={handleSendMessage} 
              disabled={!messageText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
