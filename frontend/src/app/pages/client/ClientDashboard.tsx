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
  Loader2,
  Bell,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import { QuickActions } from "../../components/QuickActions";
import { useQuery } from "@tanstack/react-query";
import { projectsAPI, applicationsAPI, teamsAPI, authAPI } from "@/lib/api";
import { useEffect, useState } from "react";

export function ClientDashboard() {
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
      } finally {
        setLoadingUser(false);
      }
    };
    fetchUser();
  }, []);

  // Fetch my outsource projects
  const { data: myProjects, isLoading: loadingProjects } = useQuery({
    queryKey: ['my-outsource-projects', currentUser?.id],
    queryFn: () => projectsAPI.getAll({ 
      owner_id: currentUser?.id,
      type: 'outsource',
    }),
    enabled: !!currentUser?.id,
  });

  // Fetch all applications for my projects (to count pending)
  const { data: applications, isLoading: loadingApplications } = useQuery({
    queryKey: ['my-applications', currentUser?.id],
    queryFn: async () => {
      const projects = await projectsAPI.getAll({ 
        owner_id: currentUser?.id,
        type: 'outsource',
      });
      // Fetch applications for each project
      const allApps = await Promise.all(
        projects.data.map((p: any) => 
          applicationsAPI.getForProject(p.id, { status: 'pending' })
        )
      );
      return allApps.flatMap(res => res.data || []);
    },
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
  const activeProjects = projects.filter((p: any) => 
    p.status === 'active' || p.status === 'in_progress'
  );
  const pendingApps = applications || [];

  // Calculate stats
  const avgProgress = projects.length > 0
    ? Math.round(projects.reduce((sum: number, p: any) => sum + (p.progress || 0), 0) / projects.length)
    : 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Панель управления</h1>
          <p className="text-muted-foreground mt-1">
            Обзор ваших аутсорс-проектов - {currentUser.full_name || currentUser.email}
          </p>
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
            {loadingProjects ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">{activeProjects.length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Всего проектов: {projects.length}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Новые заявки</CardTitle>
            <Bell className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            {loadingApplications ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">{pendingApps.length}</div>
                <p className="text-xs text-muted-foreground mt-1">Ожидают рассмотрения</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Средний прогресс</CardTitle>
            <TrendingUp className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            {loadingProjects ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">{avgProgress}%</div>
                <p className="text-xs text-muted-foreground mt-1">По всем проектам</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Роль</CardTitle>
            <Users className="w-4 h-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">Company</div>
            <p className="text-xs text-muted-foreground mt-1">
              {currentUser.is_superuser ? 'Администратор' : 'Владелец проектов'}
            </p>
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
            {loadingProjects ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground mb-3">
                  У вас пока нет проектов
                </p>
                <Button asChild>
                  <Link to="/company/projects">
                    <Plus className="w-4 h-4 mr-2" />
                    Создать первый проект
                  </Link>
                </Button>
              </div>
            ) : (
              projects.slice(0, 3).map((project: any) => (
                <div
                  key={project.id}
                  className="p-4 border border-border rounded-lg transition-colors hover:border-ring/50 cursor-pointer"
                  onClick={() => navigate(`/company/projects/${project.id}`)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-accent">
                        <FolderKanban className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{project.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs capitalize">
                            {project.status}
                          </Badge>
                          {project.budget && (
                            <span className="text-xs text-muted-foreground">
                              {project.budget}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">Открыть</Button>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Прогресс</span>
                      <span className="font-medium">{project.progress || 0}%</span>
                    </div>
                    <Progress value={project.progress || 0} className="h-2" />
                  </div>
                </div>
              ))
            )}
            {projects.length > 3 && (
              <Button variant="outline" className="w-full" asChild>
                <Link to="/company/projects">
                  Посмотреть все ({projects.length})
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Applications */}
        <Card>
          <CardHeader>
            <CardTitle>Новые заявки</CardTitle>
            <CardDescription>Требуют рассмотрения</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loadingApplications ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              </div>
            ) : pendingApps.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Нет новых заявок
              </p>
            ) : (
              pendingApps.slice(0, 4).map((app: any) => (
                <div 
                  key={app.id} 
                  className="p-3 border border-border rounded-lg cursor-pointer hover:border-ring/50"
                  onClick={() => navigate('/company/messages')}
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                        {app.user_id?.substring(0, 2).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="font-medium text-sm">Новая заявка</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(app.created_at).toLocaleDateString('ru-RU')}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">Pending</Badge>
                  </div>
                </div>
              ))
            )}
            {pendingApps.length > 4 && (
              <Button variant="outline" className="w-full" asChild>
                <Link to="/company/messages">
                  Все заявки ({pendingApps.length})
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity - заглушка */}
      <Card>
        <CardHeader>
          <CardTitle>Недавняя активность</CardTitle>
          <CardDescription>Последние обновления по проектам</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            История активности будет добавлена в следующей версии
          </p>
        </CardContent>
      </Card>

      <QuickActions role="company" />
    </div>
  );
}
