import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Progress } from "../../components/ui/progress";
import {
  Terminal,
  GitBranch,
  CheckCircle2,
  Clock,
  TrendingUp,
  Activity,
  AlertCircle,
  Code2,
  Loader2,
} from "lucide-react";
import { QuickActions } from "../../components/QuickActions";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../components/ui/tooltip";
import { useQuery } from "@tanstack/react-query";
import { projectsAPI, tasksAPI, notificationsAPI, authAPI } from "@/lib/api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

export function DeveloperDashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Get current user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await authAPI.getCurrentUser();
        setCurrentUser(user);
      } catch (error) {
        console.error('Failed to fetch user:', error);
        // User will be redirected by axios interceptor if 401
      } finally {
        setLoadingUser(false);
      }
    };
    fetchUser();
  }, []);

  // Fetch my startups
  const { data: myProjects, isLoading: loadingProjects } = useQuery({
    queryKey: ['my-projects', currentUser?.id],
    queryFn: () => projectsAPI.getAll({ 
      owner_id: currentUser?.id,
      type: 'startup',
    }),
    enabled: !!currentUser?.id,
  });

  // Fetch my tasks
  const { data: myTasks, isLoading: loadingTasks } = useQuery({
    queryKey: ['my-tasks', currentUser?.id],
    queryFn: () => tasksAPI.getAll({ 
      assignee_id: currentUser?.id,
    }),
    enabled: !!currentUser?.id,
  });

  // Fetch notifications
  const { data: notifications, isLoading: loadingNotifications } = useQuery({
    queryKey: ['notifications', currentUser?.id],
    queryFn: () => notificationsAPI.getAll({ 
      read: false,
      limit: 5,
    }),
    enabled: !!currentUser?.id,
  });

  if (loadingUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Требуется авторизация</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/login')} className="w-full">
              Войти
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const projects = myProjects?.data || [];
  const tasks = myTasks?.data || [];
  const activeProjects = projects.filter((p: any) => p.status === 'active');
  const inProgressTasks = tasks.filter((t: any) => t.status === 'in_progress');
  const highPriorityTasks = tasks.filter((t: any) => t.priority === 'high').slice(0, 4);

  return (
    <div className="developer-page p-6 space-y-6 bg-background min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Дашборд студента</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm">
            ~/accelerator/overview - {currentUser.full_name || currentUser.email}
          </p>
        </div>
        <Button 
          className="bg-indigo-600 hover:bg-indigo-700"
          onClick={() => navigate('/student/projects')}
        >
          <Terminal className="w-4 h-4 mr-2" />
          Мои проекты
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Мои задачи</CardTitle>
            <Code2 className="w-4 h-4 text-indigo-400" />
          </CardHeader>
          <CardContent>
            {loadingTasks ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold font-mono">{tasks.length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {inProgressTasks.length} в работе
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Мои стартапы</CardTitle>
            <GitBranch className="w-4 h-4 text-green-400" />
          </CardHeader>
          <CardContent>
            {loadingProjects ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold font-mono">{projects.length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {activeProjects.length} активных
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Уведомления</CardTitle>
            <Activity className="w-4 h-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            {loadingNotifications ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold text-blue-400 font-mono">
                  {notifications?.data?.length || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Непрочитанных</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Роль</CardTitle>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono capitalize">
              {currentUser.role || 'Student'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {currentUser.is_superuser ? 'Администратор' : 'Пользователь'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Active Tasks */}
        <Card className="lg:col-span-2 bg-card border-border">
          <CardHeader>
            <CardTitle>Мои задачи</CardTitle>
            <CardDescription className="text-muted-foreground font-mono text-xs">
              Приоритетные задачи по проектам
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loadingTasks ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              </div>
            ) : highPriorityTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Нет задач. Начните с создания проекта!
              </p>
            ) : (
              highPriorityTasks.map((task: any) => (
                <div
                  key={task.id}
                  className="p-3 bg-muted border border-border rounded-lg hover:border-indigo-500/50 transition-colors cursor-pointer"
                  onClick={() => navigate('/student/work')}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium">{task.title}</span>
                        {task.status === "in_progress" && (
                          <div className="flex items-center gap-1">
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground font-mono">
                          {task.project_id}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-xs h-5 ${
                            task.priority === "high"
                              ? "border-red-500/50 text-red-400"
                              : task.priority === "medium"
                              ? "border-yellow-500/50 text-yellow-400"
                              : "border-border text-muted-foreground"
                          }`}
                        >
                          {task.priority}
                        </Badge>
                        <Badge variant="outline" className="text-xs h-5">
                          {task.status}
                        </Badge>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
            {tasks.length > 4 && (
              <Button 
                variant="outline" 
                className="w-full mt-2"
                onClick={() => navigate('/student/work')}
              >
                Посмотреть все ({tasks.length})
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Projects Overview */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>Мои проекты</span>
            </CardTitle>
            <CardDescription className="text-muted-foreground font-mono text-xs">
              Статус проектов
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loadingProjects ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground mb-3">
                  У вас пока нет проектов
                </p>
                <Button 
                  size="sm"
                  onClick={() => navigate('/student/projects')}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  Создать стартап
                </Button>
              </div>
            ) : (
              projects.slice(0, 3).map((project: any) => (
                <div 
                  key={project.id} 
                  className="p-3 bg-muted border border-border rounded-lg cursor-pointer hover:border-indigo-500/50 transition-colors"
                  onClick={() => navigate(`/student/projects/${project.id}`)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-mono font-medium">{project.name}</span>
                    {project.status === "active" && (
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                    )}
                    {project.status === "pending" && (
                      <Clock className="w-4 h-4 text-yellow-400" />
                    )}
                    {project.status === "draft" && (
                      <AlertCircle className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <Badge variant="outline" className="text-xs">
                      {project.status}
                    </Badge>
                    <span className="text-muted-foreground font-mono">
                      {project.progress || 0}%
                    </span>
                  </div>
                  {project.progress !== undefined && (
                    <Progress value={project.progress} className="h-1 mt-2" />
                  )}
                </div>
              ))
            )}
            {projects.length > 3 && (
              <Button 
                variant="outline" 
                className="w-full mt-2"
                onClick={() => navigate('/student/projects')}
              >
                Все проекты ({projects.length})
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Notifications */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Последние уведомления</CardTitle>
          <CardDescription className="text-muted-foreground font-mono text-xs">
            Activity feed
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingNotifications ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            </div>
          ) : notifications?.data?.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Нет новых уведомлений
            </p>
          ) : (
            <div className="space-y-3">
              {notifications?.data?.slice(0, 5).map((notif: any) => (
                <div
                  key={notif.id}
                  className="flex items-start gap-3 p-3 bg-muted border border-border rounded-lg transition-colors"
                >
                  <GitBranch className="w-4 h-4 text-indigo-400 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs h-5 border-border text-muted-foreground">
                        {notif.type}
                      </Badge>
                    </div>
                    <p className="text-sm">{notif.content}</p>
                    <p className="text-xs text-muted-foreground mt-1 font-mono">
                      {new Date(notif.created_at).toLocaleString('ru-RU')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <QuickActions role="student" />
    </div>
  );
}

