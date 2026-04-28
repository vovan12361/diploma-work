import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogPortal,
  DialogOverlay,
  DialogClose,
} from "@/components/animate-ui/primitives/radix/dialog";
import { Search, UserCog, Ban, CheckCircle, XCircle, Mail, X } from "lucide-react";

const mockUsers = [
  {
    id: 1,
    name: "Алексей Петров",
    email: "alex@example.com",
    role: "Студент",
    stack: "Frontend",
    status: "active",
    projects: 5,
    joined: "2025-11-15",
  },
  {
    id: 2,
    name: "Мария Сидорова",
    email: "maria@example.com",
    role: "Компания",
    stack: "-",
    status: "active",
    projects: 3,
    joined: "2025-12-03",
  },
  {
    id: 3,
    name: "Иван Козлов",
    email: "ivan@example.com",
    role: "Студент",
    stack: "DevOps",
    status: "active",
    projects: 7,
    joined: "2025-10-22",
  },
  {
    id: 4,
    name: "Елена Волкова",
    email: "elena@example.com",
    role: "Студент",
    stack: "UI/UX",
    status: "pending",
    projects: 0,
    joined: "2026-03-14",
  },
  {
    id: 5,
    name: "Дмитрий Новиков",
    email: "dmitry@example.com",
    role: "Компания",
    stack: "-",
    status: "banned",
    projects: 2,
    joined: "2025-09-10",
  },
];

export function AdminUsers() {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Управление пользователями</h1>
          <p className="text-muted-foreground mt-1">Просмотр и модерация пользователей платформы</p>
        </div>
        <Button>
          <UserCog className="w-4 h-4 mr-2" />
          Добавить администратора
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Поиск по имени или email..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Роль" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все роли</SelectItem>
                <SelectItem value="company">Компания</SelectItem>
                <SelectItem value="student">Студент</SelectItem>
                <SelectItem value="admin">Администратор</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Статус" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все статусы</SelectItem>
                <SelectItem value="active">Активные</SelectItem>
                <SelectItem value="pending">На модерации</SelectItem>
                <SelectItem value="banned">Заблокированные</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Пользователи ({mockUsers.length})</CardTitle>
          <CardDescription>Список всех зарегистрированных пользователей</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Пользователь</TableHead>
                <TableHead>Роль</TableHead>
                <TableHead>Стек</TableHead>
                <TableHead>Проекты</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Дата регистрации</TableHead>
                <TableHead>Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{user.name}</div>
                      <div className="text-sm text-muted-foreground">{user.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{user.role}</Badge>
                  </TableCell>
                  <TableCell>
                    {user.stack !== "-" ? (
                      <Badge variant="secondary" className="text-xs">
                        {user.stack}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">{user.projects}</span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        user.status === "active"
                          ? "default"
                          : user.status === "pending"
                          ? "secondary"
                          : "destructive"
                      }
                    >
                      {user.status === "active"
                        ? "Активен"
                        : user.status === "pending"
                        ? "На модерации"
                        : "Заблокирован"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {new Date(user.joined).toLocaleDateString('ru-RU')}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <UserCog className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogPortal>
                          <DialogOverlay className="fixed inset-0 z-50 bg-black/80" />
                          <DialogContent
                            from="top"
                            className="fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] border bg-background p-6"
                          >
                            <DialogHeader>
                              <DialogTitle>Управление пользователем</DialogTitle>
                              <DialogDescription>
                                {user.name} ({user.email})
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <h4 className="font-medium">Информация</h4>
                                <div className="text-sm space-y-1 text-muted-foreground">
                                  <p>Роль: {user.role}</p>
                                  <p>Проектов: {user.projects}</p>
                                  <p>Статус: {user.status}</p>
                                  <p>Зарегистрирован: {new Date(user.joined).toLocaleDateString('ru-RU')}</p>
                                </div>
                              </div>
                              <DialogFooter className="flex gap-2 pt-4">
                                {user.status === "pending" && (
                                  <Button className="flex-1" variant="default">
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Одобрить
                                  </Button>
                                )}
                                {user.status === "active" && (
                                  <Button className="flex-1" variant="destructive">
                                    <Ban className="w-4 h-4 mr-2" />
                                    Заблокировать
                                  </Button>
                                )}
                                {user.status === "banned" && (
                                  <Button className="flex-1" variant="default">
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Разблокировать
                                  </Button>
                                )}
                                <Button variant="outline">
                                  <Mail className="w-4 h-4 mr-2" />
                                  Написать
                                </Button>
                              </DialogFooter>
                            </div>

                            <DialogClose className="absolute right-4 top-4">
                              <X className="size-4" />
                              <span className="sr-only">Close</span>
                            </DialogClose>
                          </DialogContent>
                        </DialogPortal>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
