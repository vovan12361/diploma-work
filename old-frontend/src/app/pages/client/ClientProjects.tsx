import { useState } from "react";
import { Link, useLocation } from "react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { Badge } from "../../components/ui/badge";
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
import { Plus, FolderKanban, Calendar, Users, DollarSign, X } from "lucide-react";

const techOptions = ["React", "Node.js", "Python", "Docker", "Kubernetes", "PostgreSQL", "MongoDB"];

const mockProjects = [
  {
    id: 1,
    name: "E-commerce платформа",
    description: "Разработка полнофункционального интернет-магазина",
    tech: ["React", "Node.js", "PostgreSQL"],
    type: "Аутсорс",
    owner: "Компания",
    status: "В работе",
    team: 5,
    deadline: "2026-06-15",
    budget: "250,000 ₽"
  },
  {
    id: 2,
    name: "Мобильное приложение",
    description: "iOS и Android приложение для доставки еды",
    tech: ["React Native", "Firebase"],
    type: "Стартап",
    owner: "Студент",
    status: "В работе",
    team: 3,
    deadline: "2026-05-20",
    budget: "180,000 ₽"
  },
  {
    id: 3,
    name: "CRM система",
    description: "Система управления взаимоотношениями с клиентами",
    tech: ["React", "Python", "MongoDB"],
    type: "Аутсорс",
    owner: "Компания",
    status: "Финализация",
    team: 4,
    deadline: "2026-04-10",
    budget: "320,000 ₽"
  },
];

export function ClientProjects() {
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const location = useLocation();
  const isStudentView = location.pathname.startsWith("/student") || location.pathname.startsWith("/developer");
  const actionLabel = isStudentView ? "Создать стартап" : "Разместить аутсорс-проект";
  const dialogTitle = isStudentView ? "Создать стартап" : "Разместить аутсорс-проект";
  const dialogDescription = isStudentView
    ? "Опишите идею, роли и цель. После создания вы автоматически становитесь руководителем проекта."
    : "Заполните информацию о проекте для команды";
  const projectTypeLabel = isStudentView ? "Студенческий стартап" : "Аутсорс-проект компании";
  const projectDetailsBase = isStudentView ? "/student/projects" : "/company/projects";
  const visibleProjects = mockProjects.filter((project) =>
    isStudentView ? project.type === "Стартап" : project.type === "Аутсорс"
  );

  const toggleTech = (tech: string) => {
    setSelectedTech(prev =>
      prev.includes(tech) ? prev.filter(t => t !== tech) : [...prev, tech]
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Проекты</h1>
          <p className="text-muted-foreground mt-1">Управление проектами и командами</p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              {actionLabel}
            </Button>
          </DialogTrigger>
          <DialogPortal>
            <DialogOverlay className="fixed inset-0 z-50 bg-black/80" />
            <DialogContent
              from="top"
              className="fixed left-[50%] top-[50%] z-50 w-full max-w-2xl max-h-[80vh] translate-x-[-50%] translate-y-[-50%] overflow-y-auto border bg-background p-6"
            >
              <DialogHeader>
                <DialogTitle>{dialogTitle}</DialogTitle>
                <DialogDescription>{dialogDescription}</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="project-name">Название проекта</Label>
                  <Input id="project-name" placeholder="Мой стартап" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Описание</Label>
                  <Textarea
                    id="description"
                    placeholder="Опишите суть вашего проекта, цели и ожидаемые результаты"
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Тип проекта</Label>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{projectTypeLabel}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {isStudentView
                        ? "Вы автоматически становитесь руководителем"
                        : "Тип фиксируется по роли"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Требуемые технологии</Label>
                  <div className="flex flex-wrap gap-2">
                    {techOptions.map((tech) => (
                      <Badge
                        key={tech}
                        variant={selectedTech.includes(tech) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => toggleTech(tech)}
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="deadline">Срок выполнения</Label>
                    <Input id="deadline" type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="budget">Бюджет (₽)</Label>
                    <Input id="budget" type="number" placeholder="300000" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="team-size">Размер команды</Label>
                  <Input id="team-size" type="number" placeholder="5" />
                </div>

                <DialogFooter className="flex gap-3 pt-4">
                  <Button className="flex-1">{actionLabel}</Button>
                  <Button variant="outline" className="flex-1">Отмена</Button>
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

      {/* Projects Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {visibleProjects.map((project) => (
          <Card key={project.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <FolderKanban className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{project.name}</CardTitle>
                    <CardDescription className="mt-1">{project.description}</CardDescription>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="outline" className="text-xs">
                        {project.type}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {project.owner}
                      </Badge>
                    </div>
                  </div>
                </div>
                <Badge variant={project.status === "В работе" ? "default" : "secondary"}>
                  {project.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <Badge key={tech} variant="outline" className="text-xs">
                    {tech}
                  </Badge>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4 pt-2">
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{project.team} чел.</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{new Date(project.deadline).toLocaleDateString('ru-RU')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{project.budget}</span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button className="flex-1" size="sm" asChild>
                  <Link to={`${projectDetailsBase}/${project.id}`}>Открыть проект</Link>
                </Button>
                <Button variant="outline" size="sm">Настройки</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
