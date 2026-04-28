import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { GripVertical, Plus } from "lucide-react";

interface Task {
  id: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high";
  assignee: string;
  labels: string[];
}

const kanbanColumns = {
  backlog: [
    {
      id: "1",
      title: "Database schema optimization",
      description: "Optimize queries for user data retrieval",
      priority: "medium" as const,
      assignee: "AP",
      labels: ["backend", "database"],
    },
    {
      id: "2",
      title: "API documentation",
      description: "Update Swagger docs for new endpoints",
      priority: "low" as const,
      assignee: "MS",
      labels: ["docs", "api"],
    },
  ],
  inProgress: [
    {
      id: "3",
      title: "User authentication flow",
      description: "Implement JWT token refresh mechanism",
      priority: "high" as const,
      assignee: "AP",
      labels: ["backend", "security"],
    },
    {
      id: "4",
      title: "CI/CD pipeline setup",
      description: "Configure GitLab CI for automated deployments",
      priority: "high" as const,
      assignee: "IK",
      labels: ["devops", "ci/cd"],
    },
  ],
  review: [
    {
      id: "5",
      title: "Payment gateway integration",
      description: "Integrate Stripe payment processing",
      priority: "medium" as const,
      assignee: "MS",
      labels: ["backend", "payment"],
    },
  ],
  done: [
    {
      id: "6",
      title: "User profile page",
      description: "Create responsive user profile component",
      priority: "medium" as const,
      assignee: "AP",
      labels: ["frontend", "ui"],
    },
    {
      id: "7",
      title: "Email notification system",
      description: "Setup email service for user notifications",
      priority: "low" as const,
      assignee: "MS",
      labels: ["backend", "notifications"],
    },
  ],
};

function KanbanColumn({ title, tasks, count }: { title: string; tasks: Task[]; count: number }) {
  return (
    <div className="flex-1 min-w-[280px]">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-muted-foreground text-sm uppercase tracking-wide">{title}</h3>
          <Badge variant="secondary" className="text-xs">
            {count}
          </Badge>
        </div>
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground">
          <Plus className="w-4 h-4" />
        </Button>
      </div>
      <div className="space-y-2">
        {tasks.map((task) => (
          <Card
            key={task.id}
            className="bg-muted border-border hover:border-indigo-500/50 transition-colors cursor-move"
          >
            <CardContent className="p-3">
              <div className="flex items-start gap-2 mb-2">
                <GripVertical className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-medium mb-1">{task.title}</h4>
                  <p className="text-xs text-muted-foreground mb-2">{task.description}</p>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {task.labels.map((label) => (
                      <Badge
                        key={label}
                        variant="outline"
                        className="text-xs h-5 border-border text-muted-foreground"
                      >
                        {label}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge
                      variant="outline"
                      className={`text-xs h-5 ${
                        task.priority === "high"
                          ? "border-red-500/50 text-red-400"
                          : task.priority === "medium"
                          ? "border-yellow-500/50 text-yellow-400"
                          : "border-green-500/50 text-green-400"
                      }`}
                    >
                      {task.priority}
                    </Badge>
                    <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-xs text-white font-medium">
                      {task.assignee}
                    </div>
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
  const [activeProject, setActiveProject] = useState("ecommerce");

  return (
    <div className="developer-page p-6 space-y-6 bg-background min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Мои задачи</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm">~/student/work</p>
        </div>
      </div>

      {/* Project Tabs */}
      <Tabs value={activeProject} onValueChange={setActiveProject}>
        <TabsList className="bg-muted border border-border">
          <TabsTrigger value="ecommerce" className="data-[state=active]:bg-background">
            E-commerce Platform
          </TabsTrigger>
          <TabsTrigger value="mobile" className="data-[state=active]:bg-background">
            Mobile App
          </TabsTrigger>
          <TabsTrigger value="crm" className="data-[state=active]:bg-background">
            CRM System
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ecommerce" className="mt-6">
          <Card className="bg-card border-border mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>E-commerce Platform</CardTitle>
                  <p className="text-sm text-muted-foreground font-mono mt-1">
                    git@gitlab.com:startup/ecommerce.git
                  </p>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="border-green-500/50 text-green-400">
                    Активный спринт
                  </Badge>
                  <Badge variant="outline" className="border-border text-muted-foreground">
                    12 / 20 задач
                  </Badge>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Kanban Board */}
          <div className="flex gap-4 overflow-x-auto pb-4">
            <KanbanColumn title="Бэклог" tasks={kanbanColumns.backlog} count={kanbanColumns.backlog.length} />
            <KanbanColumn title="В работе" tasks={kanbanColumns.inProgress} count={kanbanColumns.inProgress.length} />
            <KanbanColumn title="Ревью" tasks={kanbanColumns.review} count={kanbanColumns.review.length} />
            <KanbanColumn title="Готово" tasks={kanbanColumns.done} count={kanbanColumns.done.length} />
          </div>
        </TabsContent>

        <TabsContent value="mobile" className="mt-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Mobile App</CardTitle>
              <p className="text-sm text-muted-foreground font-mono">
                git@gitlab.com:startup/mobile-app.git
              </p>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Mobile app project board...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="crm" className="mt-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>CRM System</CardTitle>
              <p className="text-sm text-muted-foreground font-mono">
                git@gitlab.com:startup/crm-system.git
              </p>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">CRM system project board...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
