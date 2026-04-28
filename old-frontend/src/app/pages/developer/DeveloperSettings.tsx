import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { Switch } from "@/components/animate-ui/components/radix/switch";
import { Separator } from "../../components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Badge } from "../../components/ui/badge";
import {
  User,
  Code,
  Bell,
  Shield,
  GitBranch,
  LogOut,
  Save,
  Github,
  Link as LinkIcon,
} from "lucide-react";

const techStacks = ["Frontend", "Backend", "DevOps", "Mobile", "Data Science", "QA", "UI/UX"];

export function DeveloperSettings() {
  const [selectedStacks, setSelectedStacks] = useState(["Frontend", "DevOps"]);
  const [notifications, setNotifications] = useState({
    email: true,
    taskAssigned: true,
    codeReview: true,
    deployments: true,
  });

  const toggleStack = (stack: string) => {
    setSelectedStacks(prev =>
      prev.includes(stack) ? prev.filter(s => s !== stack) : [...prev, stack]
    );
  };

  return (
    <div className="developer-page p-6 space-y-6 bg-background min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Настройки студента</h1>
        <p className="text-muted-foreground mt-1 font-mono text-sm">~/student/settings</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-muted border border-border">
          <TabsTrigger value="profile" className="data-[state=active]:bg-background">
            <User className="w-4 h-4 mr-2" />
            Профиль
          </TabsTrigger>
          <TabsTrigger value="skills" className="data-[state=active]:bg-background">
            <Code className="w-4 h-4 mr-2" />
            Навыки
          </TabsTrigger>
          <TabsTrigger value="integrations" className="data-[state=active]:bg-background">
            <GitBranch className="w-4 h-4 mr-2" />
            Интеграции
          </TabsTrigger>
          <TabsTrigger value="notifications" className="data-[state=active]:bg-background">
            <Bell className="w-4 h-4 mr-2" />
            Уведомления
          </TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-background">
            <Shield className="w-4 h-4 mr-2" />
            Безопасность
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Личная информация</CardTitle>
              <CardDescription className="text-muted-foreground font-mono text-sm">
                // Update your student profile
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="w-20 h-20">
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-2xl">
                    АП
                  </AvatarFallback>
                </Avatar>
                <div>
                  <Button variant="outline" size="sm">
                    Изменить фото
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2 font-mono">PNG, JPG • до 2MB</p>
                </div>
              </div>

              <Separator />

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="devName">Имя и фамилия</Label>
                  <Input
                    id="devName"
                    defaultValue="Алексей Петров"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">Никнейм</Label>
                  <Input
                    id="username"
                    defaultValue="alexdev"
                    className="font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="devEmail">Email</Label>
                <Input
                  id="devEmail"
                  type="email"
                  defaultValue="alex@student.com"
                  className="font-mono"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="devBio">О себе</Label>
                <Textarea
                  id="devBio"
                  rows={4}
                  defaultValue="Студент full-stack направления. Специализируюсь на React, Node.js и DevOps. Ищу роли в командах и запускаю стартапы."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Город</Label>
                  <Input
                    id="location"
                    defaultValue="Москва, Россия"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience">Опыт в проектах (лет)</Label>
                  <Input
                    id="experience"
                    type="number"
                    defaultValue="5"
                    className="font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить
                </Button>
                <Button variant="outline">
                  Отмена
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Skills Tab */}
        <TabsContent value="skills" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Технологический стек</CardTitle>
              <CardDescription className="text-muted-foreground font-mono text-sm">
                // Configure your technical skills
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label>Основные навыки</Label>
                <div className="flex flex-wrap gap-2">
                  {techStacks.map((stack) => (
                    <Badge
                      key={stack}
                      variant={selectedStacks.includes(stack) ? "default" : "outline"}
                      className={`cursor-pointer ${
                        selectedStacks.includes(stack)
                          ? "bg-indigo-600 hover:bg-indigo-700"
                          : "border-border text-muted-foreground"
                      }`}
                      onClick={() => toggleStack(stack)}
                    >
                      {stack}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Технологии</Label>
                <div className="grid md:grid-cols-3 gap-2">
                  {["React", "TypeScript", "Node.js", "Docker", "Kubernetes", "PostgreSQL", "MongoDB", "Redis", "AWS"].map((tech) => (
                    <div key={tech} className="flex items-center justify-between p-2 bg-muted rounded border border-border">
                      <span className="text-sm font-mono">{tech}</span>
                      <Badge variant="outline" className="border-indigo-500/50 text-indigo-400 text-xs">
                        Expert
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label htmlFor="languages">Языки программирования</Label>
                <Textarea
                  id="languages"
                  placeholder="JavaScript, TypeScript, Python..."
                  className="font-mono"
                  rows={3}
                  defaultValue="JavaScript, TypeScript, Python, Go, Bash"
                />
              </div>

              <div className="flex gap-3">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить навыки
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Git аккаунты</CardTitle>
              <CardDescription className="text-muted-foreground font-mono text-sm">
                // Link your version control accounts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted border border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-background rounded-lg flex items-center justify-center">
                    <GitBranch className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="font-medium font-mono">GitLab</p>
                    <p className="text-sm text-muted-foreground font-mono">@alexdev</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="default" className="bg-green-600">Connected</Badge>
                  <Button variant="ghost" size="sm" className="text-muted-foreground">
                    <LinkIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-muted border border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-background rounded-lg flex items-center justify-center">
                    <Github className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium font-mono">GitHub</p>
                    <p className="text-sm text-muted-foreground font-mono">@alexdev</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="default" className="bg-green-600">Connected</Badge>
                  <Button variant="ghost" size="sm" className="text-muted-foreground">
                    <LinkIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <Button variant="outline" className="w-full">
                Add Account
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Portfolio Links</CardTitle>
              <CardDescription className="text-muted-foreground font-mono text-sm">
                // Your online presence
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="portfolio">Portfolio Website</Label>
                <Input
                  id="portfolio"
                  placeholder="https://yourportfolio.com"
                  className="font-mono"
                  defaultValue="https://alexdev.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn</Label>
                <Input
                  id="linkedin"
                  placeholder="https://linkedin.com/in/username"
                  className="font-mono"
                />
              </div>

              <div className="flex gap-3">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Save className="w-4 h-4 mr-2" />
                  Save Links
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription className="text-muted-foreground font-mono text-sm">
                // Configure alert settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-muted-foreground font-mono">Receive email alerts</p>
                </div>
                <Switch
                  checked={notifications.email}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, email: checked })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Task Assignments</Label>
                  <p className="text-sm text-muted-foreground font-mono">When you're assigned a task</p>
                </div>
                <Switch
                  checked={notifications.taskAssigned}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, taskAssigned: checked })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Code Reviews</Label>
                  <p className="text-sm text-muted-foreground font-mono">PR review requests & comments</p>
                </div>
                <Switch
                  checked={notifications.codeReview}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, codeReview: checked })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Deployment Status</Label>
                  <p className="text-sm text-muted-foreground font-mono">CI/CD pipeline notifications</p>
                </div>
                <Switch
                  checked={notifications.deployments}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, deployments: checked })
                  }
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Save className="w-4 h-4 mr-2" />
                  Save Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription className="text-muted-foreground font-mono text-sm">
                // Manage account security
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPass">Current Password</Label>
                <Input
                  id="currentPass"
                  type="password"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPass">New Password</Label>
                <Input
                  id="newPass"
                  type="password"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPass">Confirm Password</Label>
                <Input
                  id="confirmPass"
                  type="password"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button className="bg-indigo-600 hover:bg-indigo-700">Change Password</Button>
                <Button variant="outline">Cancel</Button>
              </div>

              <Separator className="my-6" />

              <div>
                <h4 className="font-semibold mb-2 font-mono">Two-Factor Auth</h4>
                <p className="text-sm text-muted-foreground mb-4">Add extra security layer</p>
                <Button variant="outline">
                  Setup 2FA
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Danger Zone */}
      <Card className="bg-card border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription className="text-muted-foreground font-mono text-sm">
            // Irreversible actions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium font-mono">Sign Out</h4>
              <p className="text-sm text-muted-foreground">Terminate current session</p>
            </div>
            <Button variant="outline">
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium font-mono">Delete Account</h4>
              <p className="text-sm text-muted-foreground">Permanently delete your account</p>
            </div>
            <Button variant="destructive">Delete Account</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
