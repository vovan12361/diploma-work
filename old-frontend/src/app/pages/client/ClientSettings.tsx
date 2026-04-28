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
  Building,
  Bell,
  Shield,
  CreditCard,
  LogOut,
  Save,
} from "lucide-react";

export function ClientSettings() {
  const [notifications, setNotifications] = useState({
    email: true,
    projectUpdates: true,
    newMessages: true,
    teamActivity: false,
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Настройки</h1>
        <p className="text-muted-foreground mt-1">Управление вашим аккаунтом и настройками</p>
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
          <TabsTrigger value="notifications">
            <Bell className="w-4 h-4 mr-2" />
            Уведомления
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="w-4 h-4 mr-2" />
            Безопасность
          </TabsTrigger>
          <TabsTrigger value="billing">
            <CreditCard className="w-4 h-4 mr-2" />
            Оплата
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Личная информация</CardTitle>
              <CardDescription>Обновите свои личные данные</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="w-20 h-20">
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-2xl">
                    МС
                  </AvatarFallback>
                </Avatar>
                <div>
                  <Button variant="outline" size="sm">Изменить фото</Button>
                  <p className="text-xs text-muted-foreground mt-2">JPG, PNG или GIF, макс. 2MB</p>
                </div>
              </div>

              <Separator />

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Имя</Label>
                  <Input id="firstName" defaultValue="Мария" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Фамилия</Label>
                  <Input id="lastName" defaultValue="Сидорова" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue="maria@example.com" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Телефон</Label>
                <Input id="phone" type="tel" defaultValue="+7 (999) 123-45-67" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">О себе</Label>
                <Textarea
                  id="bio"
                  rows={4}
                  defaultValue="Менеджер проектов компании. Ищу руководителей студенческих команд для аутсорс задач."
                />
              </div>

              <div className="flex gap-3">
                <Button>
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить изменения
                </Button>
                <Button variant="outline">Отмена</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Company Tab */}
        <TabsContent value="company" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Информация о компании</CardTitle>
              <CardDescription>Данные вашей организации</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">Название компании</Label>
                <Input id="companyName" defaultValue="StartupHub Inc." />
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">Веб-сайт</Label>
                <Input id="website" type="url" defaultValue="https://startuphub.com" />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="industry">Отрасль</Label>
                  <Input id="industry" defaultValue="E-commerce" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="size">Размер команды</Label>
                  <Input id="size" defaultValue="10-50 сотрудников" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Адрес</Label>
                <Textarea id="address" rows={3} defaultValue="Москва, ул. Тверская, д. 1" />
              </div>

              <div className="flex gap-3">
                <Button>
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить
                </Button>
                <Button variant="outline">Отмена</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Настройки уведомлений</CardTitle>
              <CardDescription>Управление типами уведомлений</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Email уведомления</Label>
                  <p className="text-sm text-muted-foreground">Получать уведомления на почту</p>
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
                  <Label>Обновления проектов</Label>
                  <p className="text-sm text-muted-foreground">Уведомления о прогрессе в проектах</p>
                </div>
                <Switch
                  checked={notifications.projectUpdates}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, projectUpdates: checked })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Новые сообщения</Label>
                  <p className="text-sm text-muted-foreground">Уведомления о новых сообщениях</p>
                </div>
                <Switch
                  checked={notifications.newMessages}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, newMessages: checked })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Активность команды</Label>
                  <p className="text-sm text-muted-foreground">Уведомления о действиях участников команды</p>
                </div>
                <Switch
                  checked={notifications.teamActivity}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, teamActivity: checked })
                  }
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button>
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить настройки
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Безопасность</CardTitle>
              <CardDescription>Управление паролем и безопасностью аккаунта</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Текущий пароль</Label>
                <Input id="currentPassword" type="password" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword">Новый пароль</Label>
                <Input id="newPassword" type="password" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Подтвердите пароль</Label>
                <Input id="confirmPassword" type="password" />
              </div>

              <div className="flex gap-3 pt-4">
                <Button>Изменить пароль</Button>
                <Button variant="outline">Отмена</Button>
              </div>

              <Separator className="my-6" />

              <div>
                <h4 className="font-semibold mb-2">Двухфакторная аутентификация</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Добавьте дополнительный уровень защиты к вашему аккаунту
                </p>
                <Button variant="outline">Настроить 2FA</Button>
              </div>

              <Separator className="my-6" />

              <div>
                <h4 className="font-semibold mb-2">Активные сеансы</h4>
                <div className="space-y-3 mt-4">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium text-sm">Chrome - Windows</p>
                      <p className="text-xs text-muted-foreground">Москва, Россия • Сейчас</p>
                    </div>
                    <Badge variant="default">Текущий</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium text-sm">Safari - iPhone</p>
                      <p className="text-xs text-muted-foreground">Москва, Россия • 2 часа назад</p>
                    </div>
                    <Button variant="ghost" size="sm">Завершить</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing Tab */}
        <TabsContent value="billing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Текущий план</CardTitle>
              <CardDescription>Управление подпиской и платежами</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg border border-border mb-6">
                <div>
                  <h3 className="font-bold text-lg">Professional Plan</h3>
                  <p className="text-sm text-muted-foreground">До 10 активных проектов</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">$49/мес</p>
                  <p className="text-sm text-muted-foreground">Следующее списание: 17 апреля</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Способы оплаты</h4>
                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-8 bg-muted rounded flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">•••• •••• •••• 4242</p>
                      <p className="text-xs text-muted-foreground">Истекает 12/26</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">Изменить</Button>
                </div>
                <Button variant="outline" className="w-full">Добавить способ оплаты</Button>
              </div>

              <Separator className="my-6" />

              <div>
                <h4 className="font-semibold mb-4">История платежей</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-muted rounded">
                    <div>
                      <p className="font-medium text-sm">Professional Plan</p>
                      <p className="text-xs text-muted-foreground">17 марта 2026</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-sm">$49.00</p>
                      <Badge variant="default" className="bg-green-600 text-xs">Оплачено</Badge>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded">
                    <div>
                      <p className="font-medium text-sm">Professional Plan</p>
                      <p className="text-xs text-muted-foreground">17 февраля 2026</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-sm">$49.00</p>
                      <Badge variant="default" className="bg-green-600 text-xs">Оплачено</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Danger Zone */}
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
            <Button variant="outline">
              <LogOut className="w-4 h-4 mr-2" />
              Выйти
            </Button>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Удалить аккаунт</h4>
              <p className="text-sm text-muted-foreground">Безвозвратно удалить ваш аккаунт и все данные</p>
            </div>
            <Button variant="destructive">Удалить аккаунт</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
