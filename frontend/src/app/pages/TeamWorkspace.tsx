import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Progress } from "../components/ui/progress";
import { LayoutDashboard, CheckSquare, GitBranch, Cloud, MessageSquare, FileText, Users, Loader2, AlertCircle } from "lucide-react";
import { projectsAPI, tasksAPI, teamsAPI } from "@/lib/api";

export function TeamWorkspace() {
  const navigate = useNavigate();
  const location = useLocation();
  const { projectId } = useParams<{ projectId: string }>();
  const isCompanyView = location.pathname.startsWith("/company") || location.pathname.startsWith("/client");
  const projectsPath = isCompanyView ? "/company/projects" : "/student/projects";
  const invitePath = isCompanyView ? "/company/leaders" : "/student/team";
  const messagesPath = isCompanyView ? "/company/messages" : "/student/messages";

  const {
    data: project,
    isLoading: loadingProject,
    error: projectError,
  } = useQuery({
    queryKey: ["workspace-project", projectId],
    queryFn: () => projectsAPI.getById(projectId as string),
    enabled: !!projectId,
  });

  const { data: tasksData, isLoading: loadingTasks } = useQuery({
    queryKey: ["workspace-project-tasks", projectId],
    queryFn: () => tasksAPI.getAll({ project_id: projectId as string, limit: 200 }),
    enabled: !!projectId,
  });

  const { data: members, isLoading: loadingMembers } = useQuery({
    queryKey: ["workspace-project-team", projectId],
    queryFn: () => teamsAPI.getMembers(projectId as string),
    enabled: !!projectId,
  });

  const tasks = tasksData?.data || [];
  const progress = typeof project?.progress === "number" ? project.progress : 0;

  const taskStats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((task: any) => task.status === "done").length;
    const inProgress = tasks.filter((task: any) => task.status === "in_progress").length;
    return { total, done, inProgress };
  }, [tasks]);

  if (loadingProject) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!projectId || projectError || !project) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
            <h2 className="mb-2 text-xl font-semibold">Workspace не найден</h2>
            <p className="mb-6 text-sm text-muted-foreground">
              Проект не существует или у вас нет доступа.
            </p>
            <Button onClick={() => navigate(projectsPath)}>Вернуться к проектам</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-background min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{project.name}</h1>
          <p className="text-muted-foreground mt-1">Workspace для совместной работы</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(projectsPath)}>К проектам</Button>
          <Button onClick={() => navigate(invitePath)}>Пригласить участника</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Команда ({members?.length || 0} участников)
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loadingMembers ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            </div>
          ) : !members || members.length === 0 ? (
            <p className="text-sm text-muted-foreground">Участники команды еще не добавлены.</p>
          ) : (
            <div className="flex gap-3 flex-wrap">
              {members.map((member: any) => (
                <div key={member.id} className="flex flex-col items-center gap-2">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                      {String(member.user_id).slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground">{String(member.user_id).slice(0, 8)}</span>
                  <Badge variant="outline" className="text-xs capitalize">{member.role}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">
            <LayoutDashboard className="w-4 h-4 mr-2" />
            Обзор
          </TabsTrigger>
          <TabsTrigger value="tasks">
            <CheckSquare className="w-4 h-4 mr-2" />
            Задачи
          </TabsTrigger>
          <TabsTrigger value="repository">
            <GitBranch className="w-4 h-4 mr-2" />
            Репозиторий
          </TabsTrigger>
          <TabsTrigger value="deployments">
            <Cloud className="w-4 h-4 mr-2" />
            Деплойменты
          </TabsTrigger>
          <TabsTrigger value="chat">
            <MessageSquare className="w-4 h-4 mr-2" />
            Чат
          </TabsTrigger>
          <TabsTrigger value="files">
            <FileText className="w-4 h-4 mr-2" />
            Файлы
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Прогресс проекта</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Общий прогресс</span>
                    <span className="font-semibold">{progress}%</span>
                  </div>
                  <Progress value={progress} />
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                  <div>
                    <div className="text-2xl font-bold">{taskStats.total}</div>
                    <div className="text-xs text-muted-foreground">Всего задач</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">{taskStats.done}</div>
                    <div className="text-xs text-muted-foreground">Выполнено</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{taskStats.inProgress}</div>
                    <div className="text-xs text-muted-foreground">В работе</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Активность команды</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Данные активности появятся после интеграции чата и событий.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="tasks" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Список задач</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingTasks ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                </div>
              ) : tasks.length === 0 ? (
                <p className="text-muted-foreground">Задачи не найдены. Добавьте их в Kanban.</p>
              ) : (
                <div className="space-y-3">
                  {tasks.map((task: any) => (
                    <div key={task.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-sm text-muted-foreground">{task.description || "Без описания"}</p>
                      </div>
                      <Badge variant="outline" className="capitalize">{task.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="repository" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Git репозиторий</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Подключение Git-репозитория будет доступно в следующем обновлении.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deployments" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Развертывания</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Интеграция деплойментов будет добавлена позже.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chat" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Командный чат</CardTitle>
            </CardHeader>
            <CardContent>
              <Button onClick={() => navigate(messagesPath)}>Открыть сообщения</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="files" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Файлы проекта</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Общий файловый раздел появится в следующих итерациях.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
