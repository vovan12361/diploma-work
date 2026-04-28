import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { Separator } from "../../components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { Loader2, LogOut, Save, Shield, User } from "lucide-react";
import { authAPI, usersAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "../../contexts/AuthContext";

interface ProfileForm {
  full_name: string;
  first_name: string;
  last_name: string;
  email: string;
  bio: string;
  location: string;
  experience_years: string;
  phone: string;
  github_url: string;
  gitlab_url: string;
  portfolio_url: string;
}

const emptyForm: ProfileForm = {
  full_name: "",
  first_name: "",
  last_name: "",
  email: "",
  bio: "",
  location: "",
  experience_years: "",
  phone: "",
  github_url: "",
  gitlab_url: "",
  portfolio_url: "",
};

export function DeveloperSettings() {
  const { toast } = useToast();
  const { logout, refreshUser } = useAuth();
  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const { data: currentUser, isLoading } = useQuery({
    queryKey: ["settings-current-user"],
    queryFn: () => authAPI.getCurrentUser(),
  });

  useEffect(() => {
    if (!currentUser) {
      return;
    }

    setForm({
      full_name: currentUser.full_name || "",
      first_name: currentUser.first_name || "",
      last_name: currentUser.last_name || "",
      email: currentUser.email || "",
      bio: currentUser.bio || "",
      location: currentUser.location || "",
      experience_years:
        typeof currentUser.experience_years === "number"
          ? String(currentUser.experience_years)
          : "",
      phone: currentUser.phone || "",
      github_url: currentUser.github_url || "",
      gitlab_url: currentUser.gitlab_url || "",
      portfolio_url: currentUser.portfolio_url || "",
    });
  }, [currentUser]);

  const updateProfileMutation = useMutation({
    mutationFn: () =>
      usersAPI.updateMe({
        full_name: form.full_name || undefined,
        first_name: form.first_name || undefined,
        last_name: form.last_name || undefined,
        email: form.email || undefined,
        bio: form.bio || undefined,
        location: form.location || undefined,
        experience_years: form.experience_years ? Number(form.experience_years) : undefined,
        phone: form.phone || undefined,
        github_url: form.github_url || undefined,
        gitlab_url: form.gitlab_url || undefined,
        portfolio_url: form.portfolio_url || undefined,
      }),
    onSuccess: async () => {
      await refreshUser();
      toast({
        title: "Профиль обновлен",
        description: "Изменения успешно сохранены",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.response?.data?.detail || "Не удалось сохранить профиль",
        variant: "destructive",
      });
    },
  });

  const updatePasswordMutation = useMutation({
    mutationFn: () =>
      usersAPI.updateMyPassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      }),
    onSuccess: () => {
      setPasswordForm({ current_password: "", new_password: "", confirm_password: "" });
      toast({
        title: "Пароль обновлен",
        description: "Новый пароль успешно сохранен",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.response?.data?.detail || "Не удалось обновить пароль",
        variant: "destructive",
      });
    },
  });

  const handleProfileSave = () => {
    if (!form.email.trim()) {
      toast({
        title: "Ошибка",
        description: "Email обязателен",
        variant: "destructive",
      });
      return;
    }

    if (form.experience_years && Number(form.experience_years) < 0) {
      toast({
        title: "Ошибка",
        description: "Опыт не может быть отрицательным",
        variant: "destructive",
      });
      return;
    }

    updateProfileMutation.mutate();
  };

  const handlePasswordSave = () => {
    if (!passwordForm.current_password || !passwordForm.new_password) {
      toast({
        title: "Ошибка",
        description: "Заполните все поля пароля",
        variant: "destructive",
      });
      return;
    }

    if (passwordForm.new_password.length < 8) {
      toast({
        title: "Ошибка",
        description: "Новый пароль должен быть не менее 8 символов",
        variant: "destructive",
      });
      return;
    }

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast({
        title: "Ошибка",
        description: "Пароли не совпадают",
        variant: "destructive",
      });
      return;
    }

    updatePasswordMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="developer-page p-6 space-y-6 bg-background min-h-screen">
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
          <TabsTrigger value="security" className="data-[state=active]:bg-background">
            <Shield className="w-4 h-4 mr-2" />
            Безопасность
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Личная информация</CardTitle>
              <CardDescription className="text-muted-foreground font-mono text-sm">
                Данные профиля используются в поиске команды и карточках пользователя
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">Имя</Label>
                  <Input
                    id="first_name"
                    value={form.first_name}
                    onChange={(event) => setForm((prev) => ({ ...prev, first_name: event.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Фамилия</Label>
                  <Input
                    id="last_name"
                    value={form.last_name}
                    onChange={(event) => setForm((prev) => ({ ...prev, last_name: event.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="full_name">Полное имя</Label>
                <Input
                  id="full_name"
                  value={form.full_name}
                  onChange={(event) => setForm((prev) => ({ ...prev, full_name: event.target.value }))}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Телефон</Label>
                  <Input
                    id="phone"
                    value={form.phone}
                    onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Город</Label>
                  <Input
                    id="location"
                    value={form.location}
                    onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience">Опыт (лет)</Label>
                  <Input
                    id="experience"
                    type="number"
                    min={0}
                    value={form.experience_years}
                    onChange={(event) => setForm((prev) => ({ ...prev, experience_years: event.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">О себе</Label>
                <Textarea
                  id="bio"
                  rows={4}
                  value={form.bio}
                  onChange={(event) => setForm((prev) => ({ ...prev, bio: event.target.value }))}
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="github">GitHub</Label>
                  <Input
                    id="github"
                    value={form.github_url}
                    onChange={(event) => setForm((prev) => ({ ...prev, github_url: event.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gitlab">GitLab</Label>
                  <Input
                    id="gitlab"
                    value={form.gitlab_url}
                    onChange={(event) => setForm((prev) => ({ ...prev, gitlab_url: event.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="portfolio">Портфолио</Label>
                  <Input
                    id="portfolio"
                    value={form.portfolio_url}
                    onChange={(event) => setForm((prev) => ({ ...prev, portfolio_url: event.target.value }))}
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={handleProfileSave} disabled={updateProfileMutation.isPending}>
                  {updateProfileMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Сохранение...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Сохранить
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Смена пароля</CardTitle>
              <CardDescription>Обновите пароль для безопасности аккаунта</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current_password">Текущий пароль</Label>
                <Input
                  id="current_password"
                  type="password"
                  value={passwordForm.current_password}
                  onChange={(event) =>
                    setPasswordForm((prev) => ({ ...prev, current_password: event.target.value }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="new_password">Новый пароль</Label>
                <Input
                  id="new_password"
                  type="password"
                  value={passwordForm.new_password}
                  onChange={(event) =>
                    setPasswordForm((prev) => ({ ...prev, new_password: event.target.value }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm_password">Подтверждение пароля</Label>
                <Input
                  id="confirm_password"
                  type="password"
                  value={passwordForm.confirm_password}
                  onChange={(event) =>
                    setPasswordForm((prev) => ({ ...prev, confirm_password: event.target.value }))
                  }
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button onClick={handlePasswordSave} disabled={updatePasswordMutation.isPending}>
                  {updatePasswordMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Обновление...
                    </>
                  ) : (
                    "Обновить пароль"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="bg-card border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription className="text-muted-foreground font-mono text-sm">
            Действия с текущей сессией
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium font-mono">Sign Out</h4>
              <p className="text-sm text-muted-foreground">Завершить текущую сессию</p>
            </div>
            <Button variant="outline" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
          <Separator />
        </CardContent>
      </Card>
    </div>
  );
}
