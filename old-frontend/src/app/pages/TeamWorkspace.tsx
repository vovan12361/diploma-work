import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Progress } from "../components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "../components/ui/tooltip";
import {
  LayoutDashboard,
  CheckSquare,
  GitBranch,
  Cloud,
  MessageSquare,
  FileText,
  Users,
} from "lucide-react";

export function TeamWorkspace() {
  return (
    <div className="p-6 space-y-6 bg-background min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">E-commerce Platform</h1>
          <p className="text-muted-foreground mt-1">Workspace для совместной работы</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Настройки</Button>
          <Button>Пригласить участника</Button>
        </div>
      </div>

      {/* Team Members */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Команда (5 участников)
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {["Алексей П.", "Мария С.", "Иван К.", "Елена В.", "Дмитрий Н."].map((name, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <Avatar className="w-12 h-12">
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                    {name.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs text-muted-foreground">{name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Workspace Tabs */}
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
                      <span className="font-semibold">65%</span>
                  </div>
                  <Progress value={65} />
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                  <div>
                    <div className="text-2xl font-bold">23</div>
                    <div className="text-xs text-muted-foreground">Всего задач</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">15</div>
                    <div className="text-xs text-muted-foreground">Выполнено</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">8</div>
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
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2" />
                    <div>
                      <p className="text-sm">
                        <span className="font-medium">Алексей П.</span> выполнил задачу
                      </p>
                      <p className="text-xs text-muted-foreground">2 часа назад</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                    <div>
                      <p className="text-sm">
                        <span className="font-medium">Мария С.</span>{" "}создала{" "}
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="underline decoration-dotted cursor-help">PR</span>
                          </TooltipTrigger>
                          <TooltipContent>PR — Pull Request</TooltipContent>
                        </Tooltip>
                        {" "}#234
                      </p>
                      <p className="text-xs text-muted-foreground">4 часа назад</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2" />
                    <div>
                      <p className="text-sm">
                        <span className="font-medium">Иван К.</span> обновил CI/CD
                      </p>
                      <p className="text-xs text-muted-foreground">6 часов назад</p>
                    </div>
                  </div>
                </div>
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
              <p className="text-muted-foreground">Kanban доска с задачами...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="repository" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Git репозиторий</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">gitlab.com/startup/ecommerce</p>
                    <p className="text-sm text-muted-foreground">Main branch: main</p>
                  </div>
                  <Badge variant="outline" className="border-green-500/50 text-green-600">
                    <CheckSquare className="w-3 h-3 mr-1" />
                    CI Passing
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 border border-border rounded-lg">
                    <div className="text-2xl font-bold">47</div>
                    <div className="text-sm text-muted-foreground">Commits</div>
                  </div>
                  <div className="p-4 border border-border rounded-lg">
                    <div className="text-2xl font-bold">8</div>
                    <div className="text-sm text-muted-foreground">Branches</div>
                  </div>
                  <div className="p-4 border border-border rounded-lg">
                    <div className="text-2xl font-bold">3</div>
                    <div className="text-sm text-muted-foreground">Pull Requests</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deployments" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Развертывания</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">Production</p>
                    <p className="text-sm text-muted-foreground">Yandex.Cloud • ru-central1-a</p>
                  </div>
                  <Badge variant="default" className="bg-green-600">Running</Badge>
                </div>
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">Staging</p>
                    <p className="text-sm text-muted-foreground">Yandex.Cloud • ru-central1-b</p>
                  </div>
                  <Badge variant="default" className="bg-green-600">Running</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chat" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Командный чат</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Чат для общения команды...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="files" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Файлы проекта</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Общие файлы и документы...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
