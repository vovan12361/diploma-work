import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { Separator } from "../../components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { Building, Loader2, LogOut, Save, Shield, User } from "lucide-react";
import { authAPI, organizationsAPI, usersAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "../../contexts/AuthContext";

interface PersonalForm {
  full_name: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  company_name: string;
}

interface CompanyForm {
  name: string;
  industry: string;
  location: string;
  size: string;
  description: string;
}

const emptyPersonal: PersonalForm = {
  full_name: "",
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  location: "",
  bio: "",
  company_name: "",
};

const emptyCompany: CompanyForm = {
  name: "",
  industry: "",
  location: "",
  size: "",
  description: "",
};

export function ClientSettings() {
  const { toast } = useToast();
  const { logout, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const [personalForm, setPersonalForm] = useState<PersonalForm>(emptyPersonal);
  const [companyForm, setCompanyForm] = useState<CompanyForm>(emptyCompany);

  const { data: currentUser, isLoading: loadingUser } = useQuery({
    queryKey: ["client-settings-user"],
    queryFn: () => authAPI.getCurrentUser(),
  });

  const { data: organizationsData, isLoading: loadingOrganizations } = useQuery({
    queryKey: ["client-settings-organizations"],
    queryFn: () => organizationsAPI.getAll({ limit: 100 }),
  });

  const myOrganization = useMemo(() => {
    const organizations = organizationsData?.data || [];
    if (!currentUser?.id) {
      return null;
    }
    return organizations.find((organization: any) => organization.owner_id === currentUser.id) || null;
  }, [currentUser?.id, organizationsData?.data]);

  useEffect(() => {
    if (!currentUser) {
      return;
    }

    setPersonalForm({
      full_name: currentUser.full_name || "",
      first_name: currentUser.first_name || "",
      last_name: currentUser.last_name || "",
      email: currentUser.email || "",
      phone: currentUser.phone || "",
      location: currentUser.location || "",
      bio: currentUser.bio || "",
      company_name: currentUser.company_name || "",
    });
  }, [currentUser]);

  useEffect(() => {
    if (!myOrganization) {
      return;
    }

    setCompanyForm({
      name: myOrganization.name || "",
      industry: myOrganization.industry || "",
      location: myOrganization.location || "",
      size: myOrganization.size || "",
      description: myOrganization.description || "",
    });
  }, [myOrganization]);

  const savePersonalMutation = useMutation({
    mutationFn: () =>
      usersAPI.updateMe({
        full_name: personalForm.full_name || undefined,
        first_name: personalForm.first_name || undefined,
        last_name: personalForm.last_name || undefined,
        email: personalForm.email || undefined,
        phone: personalForm.phone || undefined,
        location: personalForm.location || undefined,
        bio: personalForm.bio || undefined,
        company_name: personalForm.company_name || undefined,
      }),
    onSuccess: async () => {
      await refreshUser();
      toast({
        title: "Профиль обновлен",
        description: "Личные данные сохранены",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.response?.data?.detail || "Не удалось сохранить личные данные",
        variant: "destructive",
      });
    },
  });

  const saveCompanyMutation = useMutation({
    mutationFn: () => {
      const payload = {
        name: companyForm.name,
        industry: companyForm.industry || undefined,
        location: companyForm.location || undefined,
        size: companyForm.size || undefined,
        description: companyForm.description || undefined,
      };

      if (myOrganization?.id) {
        return organizationsAPI.update(myOrganization.id, payload);
      }

      return organizationsAPI.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["client-settings-organizations"] });
      toast({
        title: "Компания обновлена",
        description: "Информация о компании сохранена",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.response?.data?.detail || "Не удалось сохранить данные компании",
        variant: "destructive",
      });
    },
  });

  if (loadingUser || loadingOrganizations) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Настройки</h1>
        <p className="text-muted-foreground mt-1">Управление аккаунтом и профилем компании</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile">
            <User className="w-4 h-4 mr-2" />
            Профиль
          </TabsTrigger>
          <TabsTrigger value="company">
            <Building className="w-4 h-4 mr-2" />
            Компания
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="w-4 h-4 mr-2" />
            Безопасность
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Личная информация</CardTitle>
              <CardDescription>Обновите личные данные аккаунта</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">Имя</Label>
                  <Input
                    id="first_name"
                    value={personalForm.first_name}
                    onChange={(event) =>
                      setPersonalForm((prev) => ({ ...prev, first_name: event.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Фамилия</Label>
                  <Input
                    id="last_name"
                    value={personalForm.last_name}
                    onChange={(event) =>
                      setPersonalForm((prev) => ({ ...prev, last_name: event.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="full_name">Полное имя</Label>
                <Input
                  id="full_name"
                  value={personalForm.full_name}
                  onChange={(event) =>
                    setPersonalForm((prev) => ({ ...prev, full_name: event.target.value }))
                  }
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={personalForm.email}
                    onChange={(event) =>
                      setPersonalForm((prev) => ({ ...prev, email: event.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Телефон</Label>
                  <Input
                    id="phone"
                    value={personalForm.phone}
                    onChange={(event) =>
                      setPersonalForm((prev) => ({ ...prev, phone: event.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Город</Label>
                  <Input
                    id="location"
                    value={personalForm.location}
                    onChange={(event) =>
                      setPersonalForm((prev) => ({ ...prev, location: event.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company_name">Название компании</Label>
                  <Input
                    id="company_name"
                    value={personalForm.company_name}
                    onChange={(event) =>
                      setPersonalForm((prev) => ({ ...prev, company_name: event.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">О себе</Label>
                <Textarea
                  id="bio"
                  rows={4}
                  value={personalForm.bio}
                  onChange={(event) =>
                    setPersonalForm((prev) => ({ ...prev, bio: event.target.value }))
                  }
                />
              </div>

              <Button onClick={() => savePersonalMutation.mutate()} disabled={savePersonalMutation.isPending}>
                {savePersonalMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Сохранение...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Сохранить изменения
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="company" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Информация о компании</CardTitle>
              <CardDescription>Публичный профиль организации</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="org_name">Название компании</Label>
                <Input
                  id="org_name"
                  value={companyForm.name}
                  onChange={(event) =>
                    setCompanyForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="org_industry">Отрасль</Label>
                  <Input
                    id="org_industry"
                    value={companyForm.industry}
                    onChange={(event) =>
                      setCompanyForm((prev) => ({ ...prev, industry: event.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="org_size">Размер команды</Label>
                  <Input
                    id="org_size"
                    value={companyForm.size}
                    onChange={(event) =>
                      setCompanyForm((prev) => ({ ...prev, size: event.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="org_location">Локация</Label>
                <Input
                  id="org_location"
                  value={companyForm.location}
                  onChange={(event) =>
                    setCompanyForm((prev) => ({ ...prev, location: event.target.value }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="org_description">Описание</Label>
                <Textarea
                  id="org_description"
                  rows={4}
                  value={companyForm.description}
                  onChange={(event) =>
                    setCompanyForm((prev) => ({ ...prev, description: event.target.value }))
                  }
                />
              </div>

              <Button onClick={() => saveCompanyMutation.mutate()} disabled={saveCompanyMutation.isPending || !companyForm.name.trim()}>
                {saveCompanyMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Сохранение...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Сохранить компанию
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Безопасность</CardTitle>
              <CardDescription>Для смены пароля используйте раздел входа/восстановления или API endpoint обновления пароля.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Базовые настройки безопасности активны. Расширенные настройки будут добавлены в следующем обновлении.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-red-600">Опасная зона</CardTitle>
          <CardDescription>Необратимые действия с аккаунтом</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Выйти из аккаунта</h4>
              <p className="text-sm text-muted-foreground">Завершить текущий сеанс</p>
            </div>
            <Button variant="outline" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />
              Выйти
            </Button>
          </div>
          <Separator />
        </CardContent>
      </Card>
    </div>
  );
}
