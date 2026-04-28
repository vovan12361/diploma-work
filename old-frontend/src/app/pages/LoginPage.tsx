import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { ThemeToggleButton } from "../components/ThemeToggleButton";

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (role: "company" | "student" | "admin") => {
    // Mock login - в реальном приложении здесь будет API запрос
    navigate(`/${role}`);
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
                <Button className="w-full" onClick={() => handleLogin("company")}>
                  Войти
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
                <Button className="w-full" onClick={() => handleLogin("student")}>
                  Войти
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
                <Button className="w-full" onClick={() => handleLogin("admin")}>
                  Войти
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
