import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Progress } from "../../components/ui/progress";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import {
  FolderKanban,
  Users,
  TrendingUp,
  DollarSign,
  Plus,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router";
import { QuickActions } from "../../components/QuickActions";

const mockProjects = [
  { id: 1, name: "E-commerce платформа", progress: 65, status: "В работе", team: 5, budget: 75 },
  { id: 2, name: "Мобильное приложение", progress: 30, status: "В работе", team: 3, budget: 40 },
  { id: 3, name: "CRM система", progress: 90, status: "Финализация", team: 4, budget: 95 },
];

const mockTeamMembers = [
  { name: "Алексей П.", role: "Project Lead", status: "online" },
  { name: "Мария С.", role: "Backend", status: "online" },
  { name: "Иван К.", role: "DevOps", status: "offline" },
  { name: "Елена В.", role: "UI/UX", status: "online" },
];

export function ClientDashboard() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Панель управления</h1>
          <p className="text-muted-foreground mt-1">Обзор ваших аутсорс-проектов и руководителей</p>
        </div>
        <Button asChild>
          <Link to="/company/projects">
            <Plus className="w-4 h-4 mr-2" />
            Разместить аутсорс-проект
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Активных проектов</CardTitle>
            <FolderKanban className="w-4 h-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground mt-1">+1 за последний месяц</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Руководителей и команд</CardTitle>
            <Users className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground mt-1">В 3 аутсорс-проектах</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Средний прогресс</CardTitle>
            <TrendingUp className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">62%</div>
            <p className="text-xs text-muted-foreground mt-1">+8% за неделю</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Бюджет использован</CardTitle>
            <DollarSign className="w-4 h-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">70%</div>
            <p className="text-xs text-muted-foreground mt-1">210k из 300k ₽</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Active Projects */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Активные проекты</CardTitle>
                <CardDescription>Текущий статус ваших проектов</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/company/projects">
                  Все проекты
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {mockProjects.map((project) => (
              <div
                key={project.id}
                className="p-4 border border-border rounded-lg transition-colors hover:border-ring/50"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-accent">
                      <FolderKanban className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{project.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs">{project.status}</Badge>
                        <span className="text-xs text-muted-foreground">{project.team} участников</span>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">Открыть</Button>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Прогресс</span>
                    <span className="font-medium">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Team Members */}
        <Card>
          <CardHeader>
            <CardTitle>Команда</CardTitle>
            <CardDescription>Активные участники</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {mockTeamMembers.map((member, index) => (
              <div key={index} className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                    {member.name.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="font-medium text-sm">{member.name}</div>
                  <div className="text-xs text-muted-foreground">{member.role}</div>
                </div>
                <div className={`w-2 h-2 rounded-full ${member.status === 'online' ? 'bg-green-500' : 'bg-muted-foreground/40'}`} />
              </div>
            ))}
            <Button variant="outline" className="w-full" asChild>
              <Link to="/company/leaders">
                <Plus className="w-4 h-4 mr-2" />
                Найти руководителя
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Недавняя активность</CardTitle>
          <CardDescription>Последние обновления по проектам</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2" />
              <div className="flex-1">
                <p className="text-sm">
                  <span className="font-medium">Алексей П.</span> выполнил задачу "Настройка CI/CD"
                </p>
                <p className="text-xs text-muted-foreground mt-1">E-commerce платформа • 2 часа назад</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
              <div className="flex-1">
                <p className="text-sm">
                  <span className="font-medium">Мария С.</span> добавила комментарий к задаче
                </p>
                <p className="text-xs text-muted-foreground mt-1">CRM система • 5 часов назад</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2" />
              <div className="flex-1">
                <p className="text-sm">
                  <span className="font-medium">Новый участник</span> присоединился к команде
                </p>
                <p className="text-xs text-muted-foreground mt-1">Мобильное приложение • Вчера</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <QuickActions role="company" />
    </div>
  );
}