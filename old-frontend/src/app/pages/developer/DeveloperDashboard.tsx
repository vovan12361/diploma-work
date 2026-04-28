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
} from "lucide-react";
import { QuickActions } from "../../components/QuickActions";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../components/ui/tooltip";

const mockTasks = [
  { id: 1, title: "Implement user authentication", project: "E-commerce", priority: "high", status: "in-progress" },
  { id: 2, title: "Setup CI/CD pipeline", project: "Mobile App", priority: "medium", status: "todo" },
  { id: 3, title: "Code review for PR #234", project: "CRM System", priority: "high", status: "in-progress" },
  { id: 4, title: "Optimize database queries", project: "E-commerce", priority: "low", status: "todo" },
];

const mockPipelines = [
  { name: "e-commerce-frontend", status: "passed", branch: "main", duration: "3m 42s" },
  { name: "mobile-app-backend", status: "running", branch: "develop", duration: "1m 23s" },
  { name: "crm-api", status: "failed", branch: "feature/auth", duration: "2m 15s" },
];

const mockCommits = [
  { hash: "a3f2c1b", message: "feat: add authentication middleware", time: "2h ago", branch: "main" },
  { hash: "7d4e9a2", message: "fix: resolve CORS issues", time: "5h ago", branch: "develop" },
  { hash: "f1c8b3d", message: "refactor: optimize API endpoints", time: "1d ago", branch: "main" },
];

export function DeveloperDashboard() {
  return (
    <div className="developer-page p-6 space-y-6 bg-background min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Дашборд студента</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm">~/accelerator/overview</p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700">
          <Terminal className="w-4 h-4 mr-2" />
          Открыть workspace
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
            <div className="text-2xl font-bold font-mono">7</div>
            <p className="text-xs text-muted-foreground mt-1">2 в работе</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Мои стартапы</CardTitle>
            <GitBranch className="w-4 h-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">3</div>
            <p className="text-xs text-muted-foreground mt-1">1 активный акселератор</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Роли в командах</CardTitle>
            <Activity className="w-4 h-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400 font-mono">4</div>
            <p className="text-xs text-muted-foreground mt-1">2 лидера, 2 участника</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Рейтинг акселератора</CardTitle>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">4.8</div>
            <p className="text-xs text-muted-foreground mt-1">+0.2 за месяц</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Active Tasks */}
        <Card className="lg:col-span-2 bg-card border-border">
          <CardHeader>
            <CardTitle>Мои задачи</CardTitle>
            <CardDescription className="text-muted-foreground font-mono text-xs">
              Project roles and tasks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockTasks.map((task) => (
              <div
                key={task.id}
                className="p-3 bg-muted border border-border rounded-lg hover:border-indigo-500/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">{task.title}</span>
                      {task.status === "in-progress" && (
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground font-mono">{task.project}</span>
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
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <CheckCircle2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* CI/CD Pipelines */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="cursor-help">CI/CD</span>
                </TooltipTrigger>
                <TooltipContent>CI/CD — непрерывная интеграция и поставка</TooltipContent>
              </Tooltip>
              <span>Status</span>
            </CardTitle>
            <CardDescription className="text-muted-foreground font-mono text-xs">
              Pipeline execution
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockPipelines.map((pipeline, index) => (
              <div key={index} className="p-3 bg-muted border border-border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-mono">{pipeline.name}</span>
                  {pipeline.status === "passed" && (
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                  )}
                  {pipeline.status === "running" && (
                    <Clock className="w-4 h-4 text-blue-400 animate-pulse" />
                  )}
                  {pipeline.status === "failed" && (
                    <AlertCircle className="w-4 h-4 text-red-400" />
                  )}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground font-mono">{pipeline.branch}</span>
                  <span className="text-muted-foreground font-mono">{pipeline.duration}</span>
                </div>
                {pipeline.status === "running" && (
                  <Progress value={45} className="h-1 mt-2" />
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Commits */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Последние обновления</CardTitle>
          <CardDescription className="text-muted-foreground font-mono text-xs">
            Activity feed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockCommits.map((commit) => (
              <div
                key={commit.hash}
                className="flex items-start gap-3 p-3 bg-muted border border-border rounded-lg transition-colors"
              >
                <GitBranch className="w-4 h-4 text-indigo-400 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-yellow-400">{commit.hash}</span>
                    <Badge variant="outline" className="text-xs h-5 border-border text-muted-foreground">
                      {commit.branch}
                    </Badge>
                  </div>
                  <p className="text-sm font-mono">{commit.message}</p>
                  <p className="text-xs text-muted-foreground mt-1 font-mono">{commit.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <QuickActions role="student" />
    </div>
  );
}
