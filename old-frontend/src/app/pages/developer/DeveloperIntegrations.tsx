import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Switch } from "@/components/animate-ui/components/radix/switch";
import {
  GitBranch,
  Cloud,
  Package,
  Database,
  Github,
  CheckCircle2,
  AlertCircle,
  Settings,
  ExternalLink,
} from "lucide-react";

const integrations = [
  {
    name: "GitLab",
    icon: GitBranch,
    description: "Version control and CI/CD pipelines",
    status: "connected",
    endpoint: "gitlab.com/startup-team",
    color: "orange",
    repos: 3,
  },
  {
    name: "GitHub",
    icon: Github,
    description: "Backup repositories and collaboration",
    status: "connected",
    endpoint: "github.com/startup-team",
    color: "white",
    repos: 2,
  },
  {
    name: "Yandex.Cloud",
    icon: Cloud,
    description: "Cloud infrastructure and deployment",
    status: "connected",
    endpoint: "console.cloud.yandex.ru",
    color: "yellow",
    instances: 4,
  },
  {
    name: "Docker Hub",
    icon: Package,
    description: "Container registry and images",
    status: "connected",
    endpoint: "hub.docker.com",
    color: "blue",
    images: 12,
  },
  {
    name: "Kubernetes",
    icon: Database,
    description: "Container orchestration",
    status: "warning",
    endpoint: "k8s.startup-team.local",
    color: "blue",
    pods: 8,
  },
];

const deployments = [
  {
    name: "ecommerce-frontend",
    environment: "production",
    status: "running",
    instances: 2,
    version: "v1.2.3",
    region: "ru-central1-a",
  },
  {
    name: "ecommerce-backend",
    environment: "production",
    status: "running",
    instances: 3,
    version: "v2.1.0",
    region: "ru-central1-a",
  },
  {
    name: "mobile-api",
    environment: "staging",
    status: "stopped",
    instances: 1,
    version: "v0.9.5",
    region: "ru-central1-b",
  },
];

const containers = [
  { name: "postgres:14", status: "running", ports: "5432:5432", uptime: "15d 6h" },
  { name: "redis:alpine", status: "running", ports: "6379:6379", uptime: "15d 6h" },
  { name: "nginx:latest", status: "running", ports: "80:80, 443:443", uptime: "7d 12h" },
  { name: "node:18-alpine", status: "exited", ports: "-", uptime: "-" },
];

export function DeveloperIntegrations() {
  return (
    <div className="developer-page p-6 space-y-6 bg-background min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Интеграции</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm">~/student/integrations</p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700">
          <Settings className="w-4 h-4 mr-2" />
          Настроить
        </Button>
      </div>

      {/* Connected Services */}
      <div>
        <h2 className="text-xl font-bold mb-4">Подключенные сервисы</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {integrations.map((integration) => {
            const Icon = integration.icon;
            return (
              <Card key={integration.name} className="bg-card border-border">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 bg-muted rounded-lg flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 text-${integration.color}-400`} />
                      </div>
                      <div>
                        <CardTitle className="text-base">{integration.name}</CardTitle>
                        <CardDescription className="text-xs text-muted-foreground font-mono">
                          {integration.endpoint}
                        </CardDescription>
                      </div>
                    </div>
                    {integration.status === "connected" ? (
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-yellow-400" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">{integration.description}</p>
                  <div className="flex items-center justify-between">
                    {integration.repos !== undefined && (
                      <span className="text-xs text-muted-foreground font-mono">{integration.repos} repositories</span>
                    )}
                    {integration.instances !== undefined && (
                      <span className="text-xs text-muted-foreground font-mono">{integration.instances} instances</span>
                    )}
                    {integration.images !== undefined && (
                      <span className="text-xs text-muted-foreground font-mono">{integration.images} images</span>
                    )}
                    {integration.pods !== undefined && (
                      <span className="text-xs text-muted-foreground font-mono">{integration.pods} pods</span>
                    )}
                    <Button variant="ghost" size="sm" className="h-7 text-muted-foreground hover:text-foreground">
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Yandex.Cloud Deployments */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Yandex.Cloud Deployments</CardTitle>
              <CardDescription className="text-muted-foreground font-mono text-xs">
                Active cloud instances
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              Новый деплой
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {deployments.map((deployment) => (
              <div
                key={deployment.name}
                className="p-4 bg-muted border border-border rounded-lg"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                      <Cloud className="w-4 h-4 text-yellow-400" />
                    </div>
                    <div>
                      <h4 className="font-medium font-mono text-sm">{deployment.name}</h4>
                      <p className="text-xs text-muted-foreground font-mono">{deployment.region}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={
                        deployment.environment === "production"
                          ? "border-green-500/50 text-green-400"
                          : "border-yellow-500/50 text-yellow-400"
                      }
                    >
                      {deployment.environment}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={
                        deployment.status === "running"
                          ? "border-green-500/50 text-green-400"
                          : "border-border text-muted-foreground"
                      }
                    >
                      {deployment.status}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono">
                  <span>{deployment.instances} instances</span>
                  <span>•</span>
                  <span>{deployment.version}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Docker Containers */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Docker Containers</CardTitle>
              <CardDescription className="text-muted-foreground font-mono text-xs">
                $ docker ps -a
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                Pull Image
              </Button>
              <Button variant="outline" size="sm">
                Run Container
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {containers.map((container, index) => (
              <div
                key={index}
                className="p-3 bg-muted border border-border rounded-lg font-mono text-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        container.status === "running" ? "bg-green-400 animate-pulse" : "bg-muted-foreground"
                      }`}
                    />
                    <span>{container.name}</span>
                    <Badge
                      variant="outline"
                      className={
                        container.status === "running"
                          ? "border-green-500/50 text-green-400 text-xs"
                          : "border-border text-muted-foreground text-xs"
                      }
                    >
                      {container.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{container.ports}</span>
                    <span>{container.uptime}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* API Keys */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>API Keys & Tokens</CardTitle>
          <CardDescription className="text-muted-foreground">Manage your service credentials</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="gitlab-token">GitLab Access Token</Label>
            <div className="flex gap-2">
              <Input
                id="gitlab-token"
                type="password"
                value="glpat-xxxxxxxxxxxxxxxxxxxx"
                className="font-mono"
                readOnly
              />
              <Button variant="outline">Regenerate</Button>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="yandex-api">Yandex.Cloud API Key</Label>
            <div className="flex gap-2">
              <Input
                id="yandex-api"
                type="password"
                value="AQVN-xxxxxxxxxxxxxxxxxxxx"
                className="font-mono"
                readOnly
              />
              <Button variant="outline">Regenerate</Button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div className="space-y-0.5">
              <Label>Auto-sync repositories</Label>
              <p className="text-xs text-muted-foreground">Automatically sync changes across all repositories</p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
