import { useMemo } from "react";
import { useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Progress } from "../../components/ui/progress";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Separator } from "../../components/ui/separator";
import { Calendar, Users, Target, Rocket, CheckCircle2, Flag, Loader2, AlertCircle } from "lucide-react";
import { projectsAPI, tasksAPI, teamsAPI } from "@/lib/api";

function formatDeadline(value?: string) {
  if (!value) return "Не задан";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Не задан";
  return date.toLocaleDateString("ru-RU");
}

function normalizeStatusLabel(status?: string) {
  if (!status) return "Не указан";
  const map: Record<string, string> = {
    draft: "Черновик",
    pending: "На модерации",
    approved: "Одобрен",
    active: "Активный",
    paused: "Пауза",
    completed: "Завершен",
    archived: "Архив",
    cancelled: "Отменен",
  };
  return map[status] || status;
}

function normalizeTaskStatusLabel(status?: string) {
  if (!status) return "План";
  const map: Record<string, string> = {
    backlog: "Бэклог",
    in_progress: "В работе",
    review: "Ревью",
    done: "Готово",
  };
  return map[status] || status;
}

export function StudentStartupDetails() {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();

  const {
    data: project,
    isLoading: loadingProject,
    error: projectError,
  } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => projectsAPI.getById(projectId as string),
    enabled: !!projectId,
  });

  const { data: tasksResponse, isLoading: loadingTasks } = useQuery({
    queryKey: ["project-tasks", projectId],
    queryFn: () => tasksAPI.getAll({ project_id: projectId as string, limit: 200 }),
    enabled: !!projectId,
  });

  const { data: members, isLoading: loadingMembers } = useQuery({
    queryKey: ["project-team", projectId],
    queryFn: () => teamsAPI.getMembers(projectId as string),
    enabled: !!projectId,
  });

  const tasks = tasksResponse?.data || [];
  const ownerDisplay = useMemo(() => {
    if (!project) return "";
    const ownerMember = (members || []).find(
      (member: any) => String(member.user_id) === String(project.owner_id),
    );
    return (
      ownerMember?.full_name ||
      ownerMember?.user?.full_name ||
      ownerMember?.email ||
      String(project.owner_id).slice(0, 8) + "..."
    );
  }, [members, project]);

  const taskStats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((task: any) => task.status === "done").length;
    const inProgress = tasks.filter((task: any) => task.status === "in_progress").length;
    const backlog = tasks.filter((task: any) => task.status === "backlog").length;
    const calculatedProgress = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, inProgress, backlog, calculatedProgress };
  }, [tasks]);
  const displayProgress = taskStats.calculatedProgress;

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
            <h2 className="mb-2 text-xl font-semibold">Проект не найден</h2>
            <p className="mb-6 text-sm text-muted-foreground">
              Стартап не существует или у вас нет доступа к нему.
            </p>
            <Button onClick={() => navigate("/student/projects")}>Вернуться к проектам</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-bold">{project.name}</h1>
            <Badge>{normalizeStatusLabel(project.status)}</Badge>
            <Badge variant="secondary">{project.type === "startup" ? "Стартап" : "Проект"}</Badge>
          </div>
          <p className="text-muted-foreground mt-2">{project.description || "Описание пока не добавлено"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => navigate(`/student/team/${project.id}`)}>
            Командный workspace
          </Button>
          <Button variant="outline" onClick={() => navigate("/student/projects")}>
            Все проекты
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Обзор стартапа</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-indigo-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Тип</div>
                    <div className="font-semibold capitalize">{project.type}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Rocket className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Статус</div>
                    <div className="font-semibold">{normalizeStatusLabel(project.status)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Дедлайн</div>
                    <div className="font-semibold">{formatDeadline(project.deadline)}</div>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Прогресс</span>
                  <span className="font-semibold">{displayProgress}%</span>
                </div>
                <Progress value={displayProgress} />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <Card className="bg-muted border-border">
                  <CardContent className="p-4">
                    <div className="text-xs text-muted-foreground">Всего задач</div>
                    <div className="text-xl font-semibold">{loadingTasks ? "..." : taskStats.total}</div>
                  </CardContent>
                </Card>
                <Card className="bg-muted border-border">
                  <CardContent className="p-4">
                    <div className="text-xs text-muted-foreground">Выполнено</div>
                    <div className="text-xl font-semibold">{loadingTasks ? "..." : taskStats.done}</div>
                  </CardContent>
                </Card>
                <Card className="bg-muted border-border">
                  <CardContent className="p-4">
                    <div className="text-xs text-muted-foreground">В работе</div>
                    <div className="text-xl font-semibold">{loadingTasks ? "..." : taskStats.inProgress}</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Текущие задачи</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {loadingTasks ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                </div>
              ) : tasks.length === 0 ? (
                <p className="text-sm text-muted-foreground">Задач пока нет. Добавьте задачи в Kanban на странице «Мои задачи».</p>
              ) : (
                tasks.slice(0, 8).map((task: any, index: number) => {
                  const projectKey = project?.name
                    ?.split(" ")
                    .map((w: string) => w[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 3) || "PRJ";
                  const taskId = `${projectKey}-${String(index + 1).padStart(3, "0")}`;

                  return (
                    <div key={task.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div className="flex items-center gap-3">
                        {task.status === "done" ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        ) : task.status === "in_progress" ? (
                          <Flag className="w-5 h-5 text-blue-500" />
                        ) : (
                          <Flag className="w-5 h-5 text-muted-foreground" />
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-indigo-600">{taskId}</span>
                            <span className="font-medium">{task.title}</span>
                          </div>
                          {task.description ? (
                            <p className="text-xs text-muted-foreground">{task.description}</p>
                          ) : null}
                        </div>
                      </div>
                      <Badge variant={task.status === "done" ? "default" : "secondary"}>
                        {normalizeTaskStatusLabel(task.status)}
                      </Badge>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ключевые параметры</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Бюджет</span>
                <span className="font-medium">{project.budget || "Не указан"}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Владелец</span>
                <span className="font-medium">{ownerDisplay}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Бэклог</span>
                <span className="font-medium">{taskStats.backlog}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Команда</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {loadingMembers ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                </div>
              ) : !members || members.length === 0 ? (
                <p className="text-sm text-muted-foreground">Команда пока не сформирована.</p>
              ) : (
                members.map((member: any) => {
                  const displayName = member.full_name || member.user?.full_name || member.email || "User";
                  const initials = displayName
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2);
                  return (
                    <div key={member.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                      <Avatar>
                        <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="font-medium">{displayName}</div>
                        <div className="text-sm text-muted-foreground capitalize">{member.role}</div>
                      </div>
                      <Users className="w-4 h-4 text-muted-foreground" />
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
