import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { CheckCircle, XCircle, AlertTriangle, Eye } from "lucide-react";

const mockProjects = [
  {
    id: 1,
    name: "E-commerce платформа",
    owner: "Мария Сидорова",
    tech: ["React", "Node.js", "PostgreSQL"],
    team: 5,
    status: "approved",
    moderation: "passed",
    created: "2026-01-15",
  },
  {
    id: 2,
    name: "Мобильное приложение для доставки",
    owner: "Иван Петров",
    tech: ["React Native", "Firebase"],
    team: 3,
    status: "pending",
    moderation: "review",
    created: "2026-03-10",
  },
  {
    id: 3,
    name: "CRM система",
    owner: "Дмитрий Новиков",
    tech: ["React", "Python", "MongoDB"],
    team: 4,
    status: "approved",
    moderation: "passed",
    created: "2025-12-05",
  },
  {
    id: 4,
    name: "Социальная сеть для геймеров",
    owner: "Алексей Козлов",
    tech: ["Vue.js", "Go", "Redis"],
    team: 6,
    status: "rejected",
    moderation: "failed",
    created: "2026-03-08",
  },
  {
    id: 5,
    name: "Платформа онлайн-обучения",
    owner: "Елена Волкова",
    tech: ["Next.js", "Prisma", "PostgreSQL"],
    team: 0,
    status: "pending",
    moderation: "review",
    created: "2026-03-14",
  },
];

export function AdminProjects() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Модерация проектов</h1>
          <p className="text-muted-foreground mt-1">Проверка и управление проектами на платформе</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Всего проектов</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">45</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Одобрено</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">35</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">На модерации</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">8</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Отклонено</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">2</div>
          </CardContent>
        </Card>
      </div>

      {/* Projects Table */}
      <Card>
        <CardHeader>
          <CardTitle>Список проектов</CardTitle>
          <CardDescription>Все проекты, созданные на платформе</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Проект</TableHead>
                <TableHead>Владелец</TableHead>
                <TableHead>Технологии</TableHead>
                <TableHead>Команда</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Создан</TableHead>
                <TableHead>Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockProjects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell>
                    <div className="font-medium">{project.name}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground">{project.owner}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {project.tech.slice(0, 2).map((tech) => (
                        <Badge key={tech} variant="outline" className="text-xs">
                          {tech}
                        </Badge>
                      ))}
                      {project.tech.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{project.tech.length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span>{project.team} чел.</span>
                  </TableCell>
                  <TableCell>
                    {project.status === "approved" && (
                      <Badge variant="default" className="bg-green-600">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Одобрен
                      </Badge>
                    )}
                    {project.status === "pending" && (
                      <Badge variant="secondary" className="bg-orange-100 text-orange-700 border-orange-300">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        На модерации
                      </Badge>
                    )}
                    {project.status === "rejected" && (
                      <Badge variant="destructive">
                        <XCircle className="w-3 h-3 mr-1" />
                        Отклонен
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {new Date(project.created).toLocaleDateString('ru-RU')}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                      {project.status === "pending" && (
                        <>
                          <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700">
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
