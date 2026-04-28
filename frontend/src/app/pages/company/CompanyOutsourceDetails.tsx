import { useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Separator } from "../../components/ui/separator";
import { Calendar, DollarSign, ClipboardList, ShieldCheck, Target, Users, Loader2, AlertCircle } from "lucide-react";
import { applicationsAPI, projectsAPI } from "@/lib/api";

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

function formatDeadline(value?: string) {
  if (!value) return "Не задан";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Не задан";
  return date.toLocaleDateString("ru-RU");
}

export function CompanyOutsourceDetails() {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();

  const {
    data: project,
    isLoading: loadingProject,
    error: projectError,
  } = useQuery({
    queryKey: ["company-project", projectId],
    queryFn: () => projectsAPI.getById(projectId as string),
    enabled: !!projectId,
  });

  const { data: pendingApplications, isLoading: loadingApplications } = useQuery({
    queryKey: ["company-project-applications", projectId],
    queryFn: () => applicationsAPI.getForProject(projectId as string, { status: "pending", limit: 100 }),
    enabled: !!projectId,
  });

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
              Проект не существует или у вас нет доступа к нему.
            </p>
            <Button onClick={() => navigate("/company/projects")}>Вернуться к проектам</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const applicationsCount = pendingApplications?.data?.length || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-bold">{project.name}</h1>
            <Badge>{normalizeStatusLabel(project.status)}</Badge>
            <Badge variant="secondary">{project.type === "outsource" ? "Аутсорс-проект" : "Проект"}</Badge>
          </div>
          <p className="text-muted-foreground mt-2">{project.description || "Описание пока не добавлено"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => navigate("/company/messages")}>Смотреть заявки</Button>
          <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => navigate("/company/leaders")}>
            Пригласить руководителя
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Бриф проекта</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{project.description || "Описание отсутствует"}</p>
              <Separator />
              <div className="grid md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Бюджет</div>
                    <div className="font-semibold">{project.budget || "Не указан"}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-indigo-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Срок</div>
                    <div className="font-semibold">{formatDeadline(project.deadline)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <ClipboardList className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Прогресс</div>
                    <div className="font-semibold">{project.progress || 0}%</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Задачи и цели</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <Target className="w-4 h-4 text-indigo-600 mt-1" />
                <span className="text-sm">Опишите проект, чтобы быстрее собрать релевантную команду</span>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-green-600 mt-1" />
                <span className="text-sm">Поддерживайте статус и дедлайн в актуальном состоянии</span>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-4 h-4 text-muted-foreground mt-1" />
                <span className="text-sm">Приглашайте лидеров и участников из раздела поиска</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Технологический стек</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {(project.tech_stack || []).length === 0 ? (
                <span className="text-sm text-muted-foreground">Технологии пока не указаны</span>
              ) : (
                (project.tech_stack || []).map((tech: string) => (
                  <Badge key={tech} variant="outline">{tech}</Badge>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Отклики</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Ожидают рассмотрения</span>
                <span className="font-semibold">{loadingApplications ? "..." : applicationsCount}</span>
              </div>
              <Button variant="outline" className="w-full" onClick={() => navigate("/company/messages") }>
                Перейти к сообщениям
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
