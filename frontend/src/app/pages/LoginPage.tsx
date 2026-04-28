import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { ThemeToggleButton } from "../components/ThemeToggleButton";
import { authAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "../contexts/AuthContext";

export function LoginPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (expectedRole: "company" | "student" | "admin") => {
    if (!email || !password) {
      toast({
        title: "Ошибка",
        description: "Пожалуйста, заполните все поля",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Call real API
      const response = await authAPI.login(email, password);

      // Save token and refresh auth context user state
      await login(response.access_token);
      
      // Get current user info
      const user = await authAPI.getCurrentUser();
      localStorage.setItem('user', JSON.stringify(user));
      
      // Check if user role matches the tab they're on
      const userRole = user.role;
      
      // Map roles (student can be developer, company can be client)
      const roleMapping: Record<string, string[]> = {
        student: ['student', 'developer'],
        company: ['company', 'client'],
        admin: ['admin'],
      };
      
      // Determine where to redirect based on actual user role
      let redirectPath = '/';
      if (userRole === 'student') {
        redirectPath = '/student';
      } else if (userRole === 'company') {
        redirectPath = '/company';
      } else if (user.is_superuser || userRole === 'admin') {
        redirectPath = '/admin';
      } else if (userRole === 'mentor') {
        redirectPath = '/student'; // Mentors use student interface for now
      }
      
      toast({
        title: "Успешный вход",
        description: `Добро пожаловать, ${user.full_name || user.email}!`,
      });
      
      navigate(redirectPath);
    } catch (error: any) {
      console.error('Login error:', error);
      
      let errorMessage = "Ошибка входа. Проверьте email и пароль.";
      if (error.response?.status === 401) {
        errorMessage = "Неверный email или пароль";
      } else if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (!error.response) {
        errorMessage = "Не удалось подключиться к серверу. Проверьте, что backend запущен.";
      }
      
      toast({
        title: "Ошибка входа",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-page min-h-screen flex items-center justify-center p-6 bg-background"
    >
      <div className="w-full max-w-md">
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
          <h1 className="text-2xl font-bold mt-4">Вход в систему</h1>
          <p className="text-muted-foreground mt-2">Выберите вашу роль для входа</p>
        </div>

        <Tabs defaultValue="student" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="company">Компания</TabsTrigger>
            <TabsTrigger value="student">Студент</TabsTrigger>
            <TabsTrigger value="admin">Админ</TabsTrigger>
          </TabsList>

          <TabsContent value="company">
            <Card>
              <CardHeader>
                <CardTitle>Вход для компании</CardTitle>
                <CardDescription>Войдите чтобы управлять аутсорс проектами</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-client">Email</Label>
                  <Input
                    id="email-client"
                    type="email"
                    placeholder="company@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-client">Пароль</Label>
                  <Input
                    id="password-client"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={() => handleLogin("company")}
                  disabled={loading}
                >
                  {loading ? "Вход..." : "Войти"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="student">
            <Card>
              <CardHeader>
                <CardTitle>Вход для студента</CardTitle>
                <CardDescription>Войдите чтобы работать над проектами и стартапами</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-dev">Email</Label>
                  <Input
                    id="email-dev"
                    type="email"
                    placeholder="student@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-dev">Пароль</Label>
                  <Input
                    id="password-dev"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={() => handleLogin("student")}
                  disabled={loading}
                >
                  {loading ? "Вход..." : "Войти"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admin">
            <Card>
              <CardHeader>
                <CardTitle>Вход администратора</CardTitle>
                <CardDescription>Управление платформой</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-admin">Email</Label>
                  <Input
                    id="email-admin"
                    type="email"
                    placeholder="admin@startupteam.ru"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-admin">Пароль</Label>
                  <Input
                    id="password-admin"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={() => handleLogin("admin")}
                  disabled={loading}
                >
                  {loading ? "Вход..." : "Войти"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="text-center mt-6">
          <p className="text-sm text-muted-foreground">
            Нет аккаунта?{" "}
            <Link to="/register" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Зарегистрироваться
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
