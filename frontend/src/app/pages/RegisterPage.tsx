import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { Checkbox } from "@/components/animate-ui/components/radix/checkbox";
import { Badge } from "../components/ui/badge";
import { ThemeToggleButton } from "../components/ThemeToggleButton";
import { authAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "../contexts/AuthContext";

const techStacks = [
  "Frontend", "Backend", "DevOps", "Mobile", "Data Science", "QA", "UI/UX"
];

export function RegisterPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get("role");
  const normalizedRole = roleParam === "client"
    ? "company"
    : roleParam === "developer"
    ? "student"
    : roleParam;
  const defaultRole = normalizedRole || "student";
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    company: "",
    selectedStacks: [] as string[],
    studentRoles: ["leader", "contributor"] as string[],
    experience: "",
    github: "",
    gitlab: "",
    location: "",
    bio: "",
    phone: "",
  });

  const handleRegister = async (role: "company" | "student" | "admin") => {
    // Validate fields
    if (!formData.email || !formData.password || !formData.firstName) {
      toast({
        title: "Ошибка",
        description: "Пожалуйста, заполните обязательные поля: имя, email и пароль",
        variant: "destructive",
      });
      return;
    }

    // Simple email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast({
        title: "Ошибка",
        description: "Пожалуйста, введите корректный email",
        variant: "destructive",
      });
      return;
    }

    // Password length validation
    if (formData.password.length < 8) {
      toast({
        title: "Ошибка",
        description: "Пароль должен быть не менее 8 символов",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Map frontend role to backend role
      let apiRole: 'student' | 'company' | 'mentor' = 'student';
      if (role === 'company') {
        apiRole = 'company';
      } else if (role === 'student') {
        apiRole = 'student';
      } else {
        // admin registration not allowed via UI, use mentor as fallback
        apiRole = 'mentor';
      }

      const fullName = `${formData.firstName} ${formData.lastName}`.trim();
      const experienceYears = formData.experience ? Number(formData.experience) : undefined;

      // Register user
      await authAPI.register({
        email: formData.email,
        password: formData.password,
        full_name: fullName || formData.firstName,
        first_name: formData.firstName || undefined,
        last_name: formData.lastName || undefined,
        location: formData.location || undefined,
        bio: formData.bio || undefined,
        experience_years: Number.isNaN(experienceYears as number) ? undefined : experienceYears,
        github_url: formData.github || undefined,
        gitlab_url: formData.gitlab || undefined,
        phone: formData.phone || undefined,
        company_name: role === "company" ? formData.company || undefined : undefined,
        role: apiRole,
      });

      toast({
        title: "Регистрация успешна!",
        description: "Сейчас вы будете автоматически авторизованы",
      });

      // Auto-login after successful registration
      const loginResponse = await authAPI.login(formData.email, formData.password);
      await login(loginResponse.access_token);
      
      const user = await authAPI.getCurrentUser();
      localStorage.setItem('user', JSON.stringify(user));

      // Redirect based on role
      const redirectPath = role === 'company' ? '/company' : '/student';
      
      toast({
        title: "Добро пожаловать!",
        description: `Ваш профиль создан. Добро пожаловать, ${user.full_name || user.email}!`,
      });

      navigate(redirectPath);
    } catch (error: any) {
      console.error('Registration error:', error);
      
      let errorMessage = "Ошибка регистрации. Попробуйте еще раз.";
      if (error.response?.status === 400) {
        errorMessage = error.response.data?.detail || "Пользователь с таким email уже существует";
      } else if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (!error.response) {
        errorMessage = "Не удалось подключиться к серверу. Проверьте, что backend запущен.";
      }
      
      toast({
        title: "Ошибка регистрации",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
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
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first-name-client">Имя</Label>
                    <Input
                      id="first-name-client"
                      placeholder="Иван"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last-name-client">Фамилия</Label>
                    <Input
                      id="last-name-client"
                      placeholder="Иванов"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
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
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone-client">Телефон</Label>
                    <Input
                      id="phone-client"
                      placeholder="+7 (999) 123-45-67"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location-client">Город</Label>
                    <Input
                      id="location-client"
                      placeholder="Москва"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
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
                <div className="space-y-2">
                  <Label htmlFor="bio-client">О компании/роли</Label>
                  <Input
                    id="bio-client"
                    placeholder="Кратко опишите направление и задачи"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={() => handleRegister("company")}
                  disabled={loading}
                >
                  {loading ? "Регистрация..." : "Зарегистрироваться"}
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
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first-name-dev">Имя</Label>
                    <Input
                      id="first-name-dev"
                      placeholder="Алексей"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last-name-dev">Фамилия</Label>
                    <Input
                      id="last-name-dev"
                      placeholder="Петров"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    />
                  </div>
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

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location-dev">Город</Label>
                    <Input
                      id="location-dev"
                      placeholder="Москва"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone-dev">Телефон</Label>
                    <Input
                      id="phone-dev"
                      placeholder="+7 (999) 123-45-67"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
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

                <div className="space-y-2">
                  <Label htmlFor="bio-dev">О себе</Label>
                  <Input
                    id="bio-dev"
                    placeholder="Кратко о вашем опыте и целях"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  />
                </div>

                <Button 
                  className="w-full" 
                  onClick={() => handleRegister("student")}
                  disabled={loading}
                >
                  {loading ? "Регистрация..." : "Зарегистрироваться"}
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
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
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
                <Button 
                  className="w-full" 
                  onClick={() => handleRegister("admin")}
                  disabled={loading}
                >
                  {loading ? "Регистрация..." : "Зарегистрироваться"}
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
