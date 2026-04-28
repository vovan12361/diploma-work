import { useEffect, useMemo, useState, type DragEvent } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Label } from "../../components/ui/label";
import { GripVertical, Loader2, Plus } from "lucide-react";
import { projectsAPI, tasksAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

type TaskStatus = "backlog" | "in_progress" | "review" | "done";

type TaskPriority = "low" | "medium" | "high";

interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee_id?: string;
  labels?: string[];
}

const statusColumns: Array<{ key: TaskStatus; title: string }> = [
  { key: "backlog", title: "Бэклог" },
  { key: "in_progress", title: "В работе" },
  { key: "review", title: "Ревью" },
  { key: "done", title: "Готово" },
];

function getPriorityBadgeClass(priority: TaskPriority) {
  if (priority === "high") return "border-red-500/50 text-red-400";
  if (priority === "medium") return "border-yellow-500/50 text-yellow-400";
  return "border-green-500/50 text-green-400";
}

interface KanbanColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  isUpdating: boolean;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onDragStart: (event: DragEvent, task: Task) => void;
  onDragOver: (event: DragEvent) => void;
  onDrop: (event: DragEvent, status: TaskStatus) => void;
}

function KanbanColumn({
  title,
  status,
  tasks,
  isUpdating,
  onStatusChange,
  onDragStart,
  onDragOver,
  onDrop,
}: KanbanColumnProps) {
  return (
    <div className="flex-1 min-w-[280px]">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-muted-foreground text-sm uppercase tracking-wide">{title}</h3>
          <Badge variant="secondary" className="text-xs">
            {tasks.length}
          </Badge>
        </div>
      </div>
      <div
        className="space-y-2 min-h-[120px] rounded-lg"
        onDragOver={onDragOver}
        onDrop={(event) => onDrop(event, status)}
      >
        {tasks.map((task) => (
          <Card
            key={task.id}
            draggable
            onDragStart={(event) => onDragStart(event, task)}
            className="bg-muted border-border hover:border-indigo-500/50 transition-colors"
          >
            <CardContent className="p-3">
              <div className="flex items-start gap-2 mb-2">
                <GripVertical className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-medium mb-1">{task.title}</h4>
                  {task.description ? (
                    <p className="text-xs text-muted-foreground mb-2">{task.description}</p>
                  ) : null}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {(task.labels || []).slice(0, 3).map((label) => (
                      <Badge
                        key={label}
                        variant="outline"
                        className="text-xs h-5 border-border text-muted-foreground"
                      >
                        {label}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className={`text-xs h-5 ${getPriorityBadgeClass(task.priority)}`}
                    >
                      {task.priority}
                    </Badge>
                    <select
                      className="h-8 rounded-md border border-border bg-background px-2 text-xs"
                      value={task.status}
                      disabled={isUpdating}
                      onChange={(event) => onStatusChange(task, event.target.value as TaskStatus)}
                    >
                      <option value="backlog">Бэклог</option>
                      <option value="in_progress">В работе</option>
                      <option value="review">Ревью</option>
                      <option value="done">Готово</option>
                    </select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function DeveloperProjects() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeProjectId, setActiveProjectId] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium" as TaskPriority,
  });

  const { data: projectsResponse, isLoading: loadingProjects } = useQuery({
    queryKey: ["workspace-projects"],
    queryFn: () => projectsAPI.getAll({ type: "startup", limit: 100 }),
  });

  const projects = projectsResponse?.data || [];

  useEffect(() => {
    if (!activeProjectId && projects.length > 0) {
      setActiveProjectId(String(projects[0].id));
    }
  }, [activeProjectId, projects]);

  const activeProject = projects.find((project: any) => String(project.id) === activeProjectId);

  const { data: tasksResponse, isLoading: loadingTasks } = useQuery({
    queryKey: ["kanban-tasks", activeProjectId],
    queryFn: () => tasksAPI.getAll({ project_id: activeProjectId, limit: 200 }),
    enabled: !!activeProjectId,
  });

  const tasks = (tasksResponse?.data || []) as Task[];

  const tasksByStatus = useMemo(() => {
    return {
      backlog: tasks.filter((task) => task.status === "backlog"),
      in_progress: tasks.filter((task) => task.status === "in_progress"),
      review: tasks.filter((task) => task.status === "review"),
      done: tasks.filter((task) => task.status === "done"),
    };
  }, [tasks]);

  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      tasksAPI.update(taskId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kanban-tasks", activeProjectId] });
      queryClient.invalidateQueries({ queryKey: ["my-tasks"] });
      queryClient.invalidateQueries({ queryKey: ["my-projects"] });
      queryClient.invalidateQueries({ queryKey: ["project", activeProjectId] });
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.response?.data?.detail || "Не удалось обновить задачу",
        variant: "destructive",
      });
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: (payload: { title: string; description?: string; priority: TaskPriority }) =>
      tasksAPI.create({
        title: payload.title,
        description: payload.description,
        priority: payload.priority,
        status: "backlog",
        project_id: activeProjectId,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kanban-tasks", activeProjectId] });
      queryClient.invalidateQueries({ queryKey: ["my-tasks"] });
      setNewTask({ title: "", description: "", priority: "medium" });
      setShowCreateDialog(false);
      toast({
        title: "Задача создана",
        description: "Новая задача добавлена в бэклог",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.response?.data?.detail || "Не удалось создать задачу",
        variant: "destructive",
      });
    },
  });

  const handleCreateTask = () => {
    if (!activeProjectId) {
      toast({
        title: "Выберите проект",
        description: "Сначала выберите пространство проекта",
        variant: "destructive",
      });
      return;
    }

    if (!newTask.title.trim()) {
      toast({
        title: "Заполните название",
        description: "Название задачи обязательно",
        variant: "destructive",
      });
      return;
    }

    createTaskMutation.mutate({
      title: newTask.title.trim(),
      description: newTask.description.trim() || undefined,
      priority: newTask.priority,
    });
  };

  const handleDragStart = (event: DragEvent, task: Task) => {
    setDraggedTask(task);
    event.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (event: DragEvent, status: TaskStatus) => {
    event.preventDefault();
    if (draggedTask && draggedTask.status !== status) {
      updateTaskMutation.mutate({ taskId: draggedTask.id, status });
    }
    setDraggedTask(null);
  };

  if (loadingProjects) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="developer-page p-6 space-y-6 bg-background min-h-screen">
        <div>
          <h1 className="text-3xl font-bold">Мои задачи</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm">~/student/work</p>
        </div>

        <Card>
          <CardContent className="py-12 text-center">
            <h3 className="text-lg font-semibold mb-2">Нет проектных пространств</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Создайте стартап или присоединитесь к команде, чтобы получить доступ к Kanban.
            </p>
            <Button onClick={() => navigate("/student/projects")}>
              <Plus className="w-4 h-4 mr-2" />
              Перейти к проектам
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="developer-page p-6 space-y-6 bg-background min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Мои задачи</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm">~/student/work</p>
        </div>
      </div>

      <Tabs value={activeProjectId} onValueChange={setActiveProjectId}>
        <TabsList className="bg-muted border border-border flex flex-wrap h-auto">
          {projects.map((project: any) => (
            <TabsTrigger
              key={project.id}
              value={String(project.id)}
              className="data-[state=active]:bg-background"
            >
              {project.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {projects.map((project: any) => (
          <TabsContent key={project.id} value={String(project.id)} className="mt-6 space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{project.name}</CardTitle>
                    <p className="text-sm text-muted-foreground font-mono mt-1">
                      Пространство проекта #{String(project.id).slice(0, 8)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="capitalize">
                      {project.status}
                    </Badge>
                    <Badge variant="outline" className="border-border text-muted-foreground">
                      {tasks.length} задач
                    </Badge>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Создать задачу</CardTitle>
                  <Button onClick={() => setShowCreateDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Новая задача
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Создавайте задачи через отдельное окно, чтобы сразу заполнить все данные.
                </p>
              </CardContent>
            </Card>

            {loadingTasks ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              </div>
            ) : (
              <div className="flex gap-4 overflow-x-auto pb-4">
                {statusColumns.map((column) => (
                  <KanbanColumn
                    key={column.key}
                    title={column.title}
                    status={column.key}
                    tasks={tasksByStatus[column.key]}
                    isUpdating={updateTaskMutation.isPending}
                    onStatusChange={(task, status) => {
                      if (status === task.status) {
                        return;
                      }
                      updateTaskMutation.mutate({ taskId: task.id, status });
                    }}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {showCreateDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setShowCreateDialog(false)}
          />
          <Card className="relative z-50 w-full max-w-lg">
            <CardHeader>
              <CardTitle>Новая задача</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="task-title">Название</Label>
                <Input
                  id="task-title"
                  placeholder="Например: Подготовить пользовательский поток"
                  value={newTask.title}
                  onChange={(event) => setNewTask((prev) => ({ ...prev, title: event.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-description">Описание</Label>
                <Textarea
                  id="task-description"
                  rows={3}
                  placeholder="Кратко опишите задачу"
                  value={newTask.description}
                  onChange={(event) => setNewTask((prev) => ({ ...prev, description: event.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-priority">Приоритет</Label>
                <select
                  id="task-priority"
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                  value={newTask.priority}
                  onChange={(event) =>
                    setNewTask((prev) => ({
                      ...prev,
                      priority: event.target.value as TaskPriority,
                    }))
                  }
                >
                  <option value="low">Низкий</option>
                  <option value="medium">Средний</option>
                  <option value="high">Высокий</option>
                </select>
              </div>
              <div className="flex gap-3">
                <Button onClick={handleCreateTask} disabled={createTaskMutation.isPending} className="flex-1">
                  {createTaskMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Создание...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Создать
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateDialog(false)}
                  className="flex-1"
                >
                  Отмена
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
