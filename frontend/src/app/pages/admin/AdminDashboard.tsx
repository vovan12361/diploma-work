import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import {
  Users,
  FolderKanban,
  Activity,
  TrendingUp,
  UserCheck,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { adminAPI, projectsAPI, authAPI } from "@/lib/api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

export function AdminDashboard() {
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

  // Fetch users analytics
  const { data: usersAnalytics, isLoading: loadingUsers } = useQuery({
    queryKey: ['admin-users-analytics'],
    queryFn: () => adminAPI.getUsersAnalytics(),
    enabled: !!currentUser?.id && (currentUser?.is_superuser || currentUser?.role === 'admin'),
  });

  // Fetch projects analytics
  const { data: projectsAnalytics, isLoading: loadingProjects } = useQuery({
    queryKey: ['admin-projects-analytics'],
    queryFn: () => adminAPI.getProjectsAnalytics(),
    enabled: !!currentUser?.id && (currentUser?.is_superuser || currentUser?.role === 'admin'),
  });

  // Fetch pending projects for moderation
  const { data: pendingProjects, isLoading: loadingPending } = useQuery({
    queryKey: ['admin-pending-projects'],
    queryFn: () => projectsAPI.getAll({ status: 'pending', limit: 10 }),
    enabled: !!currentUser?.id && (currentUser?.is_superuser || currentUser?.role === 'admin'),
  });

  if (loadingUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!currentUser?.is_superuser && currentUser?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Доступ запрещен</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              У вас нет прав для доступа к админ-панели
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const usersData = usersAnalytics || {};
  const projectsData = projectsAnalytics || {};
  const pending = pendingProjects?.data || [];

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Панель администратора</h1>
        <p className="text-slate-600 mt-1">
          Обзор платформы и аналитика - {currentUser.full_name || currentUser.email}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Всего пользователей</CardTitle>
            <Users className="w-4 h-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            {loadingUsers ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold text-slate-900">{usersData.total_users || 0}</div>
                <p className="text-xs text-slate-500 mt-1">
                  Студентов: {usersData.by_role?.student || 0}, Компаний: {usersData.by_role?.company || 0}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Всего проектов</CardTitle>
            <FolderKanban className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            {loadingProjects ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold text-slate-900">{projectsData.total_projects || 0}</div>
                <p className="text-xs text-slate-500 mt-1">
                  Активных: {projectsData.by_status?.active || 0}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Одобренные</CardTitle>
            <UserCheck className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            {loadingProjects ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold text-slate-900">{projectsData.by_status?.approved || 0}</div>
                <p className="text-xs text-green-600 mt-1">Проектов</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">На модерации</CardTitle>
            <AlertTriangle className="w-4 h-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            {loadingPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold text-slate-900">{pending.length}</div>
                <p className="text-xs text-orange-600 mt-1">требуют проверки</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* User Statistics */}
        <Card>
          <CardHeader>
            <CardTitle>Статистика пользователей</CardTitle>
            <CardDescription>Распределение по ролям</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingUsers ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-slate-100 rounded-lg">
                  <span className="text-sm font-medium">Студенты</span>
                  <Badge variant="secondary">{usersData.by_role?.student || 0}</Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-100 rounded-lg">
                  <span className="text-sm font-medium">Компании</span>
                  <Badge variant="secondary">{usersData.by_role?.company || 0}</Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-100 rounded-lg">
                  <span className="text-sm font-medium">Менторы</span>
                  <Badge variant="secondary">{usersData.by_role?.mentor || 0}</Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-100 rounded-lg">
                  <span className="text-sm font-medium">Администраторы</span>
                  <Badge variant="secondary">{usersData.by_role?.admin || 0}</Badge>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Project Statistics */}
        <Card>
          <CardHeader>
            <CardTitle>Статистика проектов</CardTitle>
            <CardDescription>Распределение по статусам</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingProjects ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-slate-100 rounded-lg">
                  <span className="text-sm font-medium">Активные</span>
                  <Badge className="bg-green-600">{projectsData.by_status?.active || 0}</Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-100 rounded-lg">
                  <span className="text-sm font-medium">Одобренные</span>
                  <Badge className="bg-blue-600">{projectsData.by_status?.approved || 0}</Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-100 rounded-lg">
                  <span className="text-sm font-medium">На модерации</span>
                  <Badge className="bg-orange-600">{projectsData.by_status?.pending || 0}</Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-100 rounded-lg">
                  <span className="text-sm font-medium">Черновики</span>
                  <Badge variant="secondary">{projectsData.by_status?.draft || 0}</Badge>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pending Moderation */}
      <Card>
        <CardHeader>
          <CardTitle>Проекты на модерации</CardTitle>
          <CardDescription>Требуют одобрения администратора</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingPending ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            </div>
          ) : pending.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">
              Нет проектов на модерации
            </p>
          ) : (
            <div className="space-y-3">
              {pending.map((project: any) => (
                <div
                  key={project.id}
                  className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:border-indigo-300 transition-colors cursor-pointer"
                  onClick={() => navigate(`/admin/projects/${project.id}`)}
                >
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-900">{project.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs capitalize">
                        {project.type}
                      </Badge>
                      <span className="text-xs text-slate-500">
                        {new Date(project.created_at).toLocaleDateString('ru-RU')}
                      </span>
                    </div>
                  </div>
                  <Badge className="bg-orange-600">Pending</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
