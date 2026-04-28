import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { Checkbox } from "@/components/animate-ui/components/radix/checkbox";
import { Badge } from "../components/ui/badge";
import { useTheme } from "../contexts/ThemeContext";
import { ThemeToggleButton } from "../components/ThemeToggleButton";

const techStacks = [
  "Frontend", "Backend", "DevOps", "Mobile", "Data Science", "QA", "UI/UX"
];

export function RegisterPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get("role");
  const normalizedRole = roleParam === "client"
    ? "company"
    : roleParam === "developer"
    ? "student"
    : roleParam;
  const defaultRole = normalizedRole || "student";
  const isDark = theme === "dark";
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    company: "",
    selectedStacks: [] as string[],
    studentRoles: ["leader", "contributor"] as string[],
    experience: "",
    github: "",
    gitlab: "",
  });

  const handleRegister = (role: string) => {
    // Mock registration
    navigate(`/${role}`);
  };

  const toggleStack = (stack: string) => {
    setFormData(prev => ({
      ...prev,
      selectedStacks: prev.selectedStacks.includes(stack)
        ? prev.selectedStacks.filter(s => s !== stack)
        : [...prev.selectedStacks, stack]
    }));
  };

  const toggleStudentRole = (role: string) => {
    setFormData(prev => ({
      ...prev,
      studentRoles: prev.studentRoles.includes(role)
        ? prev.studentRoles.filter(r => r !== role)
        : [...prev.studentRoles, role]
    }));
  };

  return (
    <div
      className="auth-page min-h-screen flex items-center justify-center p-6 bg-background"
    >
      <div className="w-full max-w-2xl">
        <div className="flex justify-end mb-3">
          <ThemeToggleButton
              variant="outline"
              size="icon"
              moonClassName="w-5 h-5"
              sunClassName="w-5 h-5"
            />
        </div>
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-2xl mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-white">
              S
            </div>
            <span>StartupTeam</span>
          </Link>
          <h1 className="text-2xl font-bold mt-4">Регистрация</h1>
          <p className="text-muted-foreground mt-2">Выберите вашу роль и создайте аккаунт</p>
        </div>

        <Tabs defaultValue={defaultRole} className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="company">Компания</TabsTrigger>
            <TabsTrigger value="student">Студент</TabsTrigger>
            <TabsTrigger value="admin">Админ</TabsTrigger>
          </TabsList>

          <TabsContent value="company">
            <Card>
              <CardHeader>
                <CardTitle>Регистрация компании</CardTitle>
                <CardDescription>Создайте аккаунт для размещения аутсорс проектов</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name-client">Имя</Label>
                    <Input
                      id="name-client"
                      placeholder="Иван Иванов"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company">Компания</Label>
                    <Input
                      id="company"
                      placeholder="Название компании"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email-client">Email</Label>
                  <Input
                    id="email-client"
                    type="email"
                    placeholder="company@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-client">Пароль</Label>
                  <Input
                    id="password-client"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
                <Button className="w-full" onClick={() => handleRegister("company")}>
                  Зарегистрироваться
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="student">
            <Card>
              <CardHeader>
                <CardTitle>Регистрация студента</CardTitle>
                <CardDescription>Создайте профиль студента и портфолио</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name-dev">Имя</Label>
                  <Input
                    id="name-dev"
                    placeholder="Алексей Петров"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email-dev">Email</Label>
                  <Input
                    id="email-dev"
                    type="email"
                    placeholder="student@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-dev">Пароль</Label>
                  <Input
                    id="password-dev"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Технологический стек</Label>
                  <div className="flex flex-wrap gap-2">
                    {techStacks.map((stack) => (
                      <Badge
                        key={stack}
                        variant={formData.selectedStacks.includes(stack) ? "default" : "outline"}
                        className={`cursor-pointer ${!formData.selectedStacks.includes(stack) ? "border-border text-muted-foreground" : ""}`}
                        onClick={() => toggleStack(stack)}
                      >
                        {stack}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Роль в проектах</Label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <label className="flex items-center gap-2 rounded-md border border-border px-3 py-2">
                      <Checkbox
                        checked={formData.studentRoles.includes("leader")}
                        onCheckedChange={() => toggleStudentRole("leader")}
                      />
                      <span className="text-sm">Руководитель проекта</span>
                    </label>
                    <label className="flex items-center gap-2 rounded-md border border-border px-3 py-2">
                      <Checkbox
                        checked={formData.studentRoles.includes("contributor")}
                        onCheckedChange={() => toggleStudentRole("contributor")}
                      />
                      <span className="text-sm">Участник команды</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experience">Опыт в проектах (лет)</Label>
                  <Input
                    id="experience"
                    type="number"
                    placeholder="3"
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="github">GitHub</Label>
                    <Input
                      id="github"
                      placeholder="github.com/username"
                      value={formData.github}
                      onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gitlab">GitLab</Label>
                    <Input
                      id="gitlab"
                      placeholder="gitlab.com/username"
                      value={formData.gitlab}
                      onChange={(e) => setFormData({ ...formData, gitlab: e.target.value })}
                    />
                  </div>
                </div>

                <Button className="w-full" onClick={() => handleRegister("student")}>
                  Зарегистрироваться
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admin">
            <Card>
              <CardHeader>
                <CardTitle>Регистрация администратора</CardTitle>
                <CardDescription>Доступ только по приглашению</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name-admin">Имя</Label>
                  <Input
                    id="name-admin"
                    placeholder="Администратор"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email-admin">Email</Label>
                  <Input
                    id="email-admin"
                    type="email"
                    placeholder="admin@startupteam.ru"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-admin">Пароль</Label>
                  <Input
                    id="password-admin"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invite-code">Код приглашения</Label>
                  <Input
                    id="invite-code"
                    placeholder="ADMIN-XXXX-XXXX"
                  />
                </div>
                <Button className="w-full" onClick={() => handleRegister("admin")}>
                  Зарегистрироваться
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="text-center mt-6">
          <p className="text-sm text-muted-foreground">
            Уже есть аккаунт?{" "}
            <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Войти
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
