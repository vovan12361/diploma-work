import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { Badge } from "../../components/ui/badge";
import { Plus, FolderKanban, Loader2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsAPI, authAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export function ClientProjects() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const location = useLocation();
  const isStudentView = location.pathname.startsWith("/student") || location.pathname.startsWith("/developer");
  
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    search: '',
  });
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    tech_stack: [] as string[],
    deadline: '',
    budget: '',
  });
  const [dialogOpen, setDialogOpen] = useState(false);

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

  // Fetch projects
  const projectType = isStudentView ? 'startup' : 'outsource';
  const { data: projectsData, isLoading: loadingProjects } = useQuery({
    queryKey: ['projects', projectType, filters],
    queryFn: () => projectsAPI.getAll({
      type: projectType,
      status: filters.status || undefined,
      owner_id: currentUser?.id, // Only my projects
    }),
    enabled: !!currentUser?.id,
  });

  // Create project mutation
  const createProject = useMutation({
    mutationFn: (data: any) => projectsAPI.create(data),
    onSuccess: (createdProject: any) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['my-projects'] });
      queryClient.invalidateQueries({ queryKey: ['my-outsource-projects'] });
      toast({
        title: "Проект создан!",
        description: "Ваш проект успешно создан",
      });
      setDialogOpen(false);
      setFormData({
        name: '',
        description: '',
        tech_stack: [],
        deadline: '',
        budget: '',
      });

      if (createdProject?.id) {
        navigate(
          isStudentView
            ? `/student/projects/${createdProject.id}`
            : `/company/projects/${createdProject.id}`,
        );
      }
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.response?.data?.detail || "Не удалось создать проект",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name) {
      toast({
        title: "Ошибка",
        description: "Название проекта обязательно",
        variant: "destructive",
      });
      return;
    }

    createProject.mutate({
      name: formData.name,
      description: formData.description,
      type: projectType,
      tech_stack: formData.tech_stack,
      deadline: formData.deadline || undefined,
      budget: formData.budget || undefined,
      status: 'draft',
    });
  };

  const projects = projectsData?.data || [];
  const filteredProjects = projects.filter((p: any) => {
    if (filters.search && !p.name.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    return true;
  });

  if (loadingUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Проекты</h1>
          <p className="text-muted-foreground mt-1">Управление проектами и командами</p>
        </div>
        
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {isStudentView ? "Создать стартап" : "Разместить аутсорс-проект"}
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label>Поиск</Label>
              <Input
                placeholder="Название проекта..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>
            <div>
              <Label>Статус</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <option value="">Все</option>
                <option value="draft">Черновик</option>
                <option value="pending">На модерации</option>
                <option value="approved">Одобрено</option>
                <option value="active">Активный</option>
                <option value="completed">Завершен</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => setFilters({ status: '', search: '' })}
                className="w-full"
              >
                Сбросить фильтры
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects Grid */}
      {loadingProjects ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FolderKanban className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Нет проектов</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {isStudentView 
                ? "Создайте свой первый стартап" 
                : "Разместите свой первый аутсорс-проект"}
            </p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Создать проект
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {filteredProjects.map((project: any) => (
            <Card 
              key={project.id} 
              className="hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => navigate(isStudentView 
                ? `/student/projects/${project.id}` 
                : `/company/projects/${project.id}`
              )}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <FolderKanban className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{project.name}</CardTitle>
                      <CardDescription className="mt-1 line-clamp-2">
                        {project.description || "Без описания"}
                      </CardDescription>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <Badge variant="outline" className="text-xs capitalize">
                          {project.status}
                        </Badge>
                        {project.tech_stack && project.tech_stack.map((tech: string) => (
                          <Badge key={tech} variant="secondary" className="text-xs">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  {project.deadline && (
                    <span>Дедлайн: {new Date(project.deadline).toLocaleDateString('ru-RU')}</span>
                  )}
                  {project.budget && <span>{project.budget}</span>}
                  {project.progress !== undefined && (
                    <span>{project.progress}% выполнено</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Project Dialog */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/80" onClick={() => setDialogOpen(false)} />
          <Card className="relative z-50 w-full max-w-2xl max-h-[80vh] overflow-y-auto m-4">
            <CardHeader>
              <CardTitle>
                {isStudentView ? "Создать стартап" : "Разместить аутсорс-проект"}
              </CardTitle>
              <CardDescription>
                Заполните информацию о проекте
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Название проекта *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Мой проект"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Описание</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Опишите суть проекта..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="deadline">Срок выполнения</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="budget">Бюджет (₽)</Label>
                    <Input
                      id="budget"
                      type="text"
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      placeholder="300000"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit" disabled={createProject.isPending} className="flex-1">
                    {createProject.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Создание...
                      </>
                    ) : (
                      "Создать проект"
                    )}
                  </Button>
                  <Button 
                    type="button"
                    variant="outline" 
                    onClick={() => setDialogOpen(false)}
                    className="flex-1"
                  >
                    Отмена
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
