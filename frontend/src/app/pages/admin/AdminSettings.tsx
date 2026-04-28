import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Switch } from "@/components/animate-ui/components/radix/switch";
import { Separator } from "../../components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { Badge } from "../../components/ui/badge";
import {
  Settings,
  Database,
  Mail,
  Shield,
  Server,
  Save,
} from "lucide-react";

export function AdminSettings() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Настройки системы</h1>
        <p className="text-muted-foreground mt-1">Управление платформой и интеграциями</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">
            <Settings className="w-4 h-4 mr-2" />
            Общие
          </TabsTrigger>
          <TabsTrigger value="database">
            <Database className="w-4 h-4 mr-2" />
            База данных
          </TabsTrigger>
          <TabsTrigger value="email">
            <Mail className="w-4 h-4 mr-2" />
            Email
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="w-4 h-4 mr-2" />
            Безопасность
          </TabsTrigger>
          <TabsTrigger value="integrations">
            <Server className="w-4 h-4 mr-2" />
            Интеграции
          </TabsTrigger>
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Общие настройки платформы</CardTitle>
              <CardDescription>Основные параметры системы</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="platformName">Название платформы</Label>
                <Input id="platformName" defaultValue="StartupTeam" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="platformUrl">URL платформы</Label>
                <Input id="platformUrl" defaultValue="https://startupteam.ru" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="supportEmail">Email поддержки</Label>
                <Input id="supportEmail" type="email" defaultValue="support@startupteam.ru" />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Регистрация новых пользователей</Label>
                  <p className="text-sm text-muted-foreground">Разрешить публичную регистрацию</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Модерация проектов</Label>
                  <p className="text-sm text-muted-foreground">Требовать одобрение новых проектов</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Режим обслуживания</Label>
                  <p className="text-sm text-muted-foreground">Временно отключить доступ к платформе</p>
                </div>
                <Switch />
              </div>

              <div className="flex gap-3 pt-4">
                <Button>
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить изменения
                </Button>
                <Button variant="outline">Отмена</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Database Tab */}
        <TabsContent value="database" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Настройки базы данных</CardTitle>
              <CardDescription>Конфигурация подключения к БД</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="dbHost">Хост</Label>
                <Input id="dbHost" defaultValue="localhost" />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dbPort">Порт</Label>
                  <Input id="dbPort" defaultValue="5432" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dbName">Имя базы данных</Label>
                  <Input id="dbName" defaultValue="startupteam_db" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dbUser">Пользователь</Label>
                <Input id="dbUser" defaultValue="postgres" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dbPassword">Пароль</Label>
                <Input id="dbPassword" type="password" defaultValue="••••••••" />
              </div>

              <Separator />

              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="font-semibold text-green-900">Статус: Подключено</span>
                </div>
                <p className="text-sm text-green-700">База данных работает нормально</p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button>Проверить подключение</Button>
                <Button variant="outline">Создать резервную копию</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Tab */}
        <TabsContent value="email" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Настройки Email</CardTitle>
              <CardDescription>SMTP конфигурация для отправки писем</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="smtpHost">SMTP Хост</Label>
                <Input id="smtpHost" defaultValue="smtp.yandex.ru" />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="smtpPort">Порт</Label>
                  <Input id="smtpPort" defaultValue="587" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpEncryption">Шифрование</Label>
                  <Input id="smtpEncryption" defaultValue="TLS" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="smtpUsername">Email отправителя</Label>
                <Input id="smtpUsername" type="email" defaultValue="noreply@startupteam.ru" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="smtpPassword">Пароль</Label>
                <Input id="smtpPassword" type="password" defaultValue="••••••••" />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Приветственные письма</Label>
                  <p className="text-sm text-muted-foreground">Отправлять при регистрации</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Уведомления по email</Label>
                  <p className="text-sm text-muted-foreground">Системные уведомления</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex gap-3 pt-4">
                <Button>
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить
                </Button>
                <Button variant="outline">Отправить тестовое письмо</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Настройки безопасности</CardTitle>
              <CardDescription>Параметры защиты платформы</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Двухфакторная аутентификация</Label>
                  <p className="text-sm text-muted-foreground">Требовать 2FA для всех пользователей</p>
                </div>
                <Switch />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Email верификация</Label>
                  <p className="text-sm text-muted-foreground">Требовать подтверждение email при регистрации</p>
                </div>
                <Switch defaultChecked />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="sessionTimeout">Таймаут сессии (минуты)</Label>
                <Input id="sessionTimeout" type="number" defaultValue="60" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxLoginAttempts">Максимум попыток входа</Label>
                <Input id="maxLoginAttempts" type="number" defaultValue="5" />
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold mb-3">IP Белый список</h4>
                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between p-2 bg-muted rounded border border-border">
                    <span className="font-mono text-sm">192.168.1.1</span>
                    <Button variant="ghost" size="sm">Удалить</Button>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-muted rounded border border-border">
                    <span className="font-mono text-sm">10.0.0.0/24</span>
                    <Button variant="ghost" size="sm">Удалить</Button>
                  </div>
                </div>
                <Button variant="outline" size="sm">Добавить IP адрес</Button>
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

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Интеграции</CardTitle>
              <CardDescription>Настройка внешних сервисов</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* GitLab */}
              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-semibold">GitLab</h4>
                    <p className="text-sm text-muted-foreground">Интеграция с GitLab API</p>
                  </div>
                  <Badge variant="default" className="bg-green-600">Активна</Badge>
                </div>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="gitlabUrl">GitLab URL</Label>
                    <Input id="gitlabUrl" defaultValue="https://gitlab.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gitlabToken">Access Token</Label>
                    <Input id="gitlabToken" type="password" defaultValue="glpat-••••••••••••••••" />
                  </div>
                </div>
              </div>

              {/* Yandex Cloud */}
              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-semibold">Yandex.Cloud</h4>
                    <p className="text-sm text-muted-foreground">Облачная инфраструктура</p>
                  </div>
                  <Badge variant="default" className="bg-green-600">Активна</Badge>
                </div>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="yandexId">Cloud ID</Label>
                    <Input id="yandexId" defaultValue="b1g••••••••••••" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="yandexKey">API Key</Label>
                    <Input id="yandexKey" type="password" defaultValue="AQVN••••••••••••••" />
                  </div>
                </div>
              </div>

              {/* Docker Hub */}
              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-semibold">Docker Hub</h4>
                    <p className="text-sm text-muted-foreground">Container registry</p>
                  </div>
                  <Badge variant="secondary">Не активна</Badge>
                </div>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="dockerUser">Username</Label>
                    <Input id="dockerUser" placeholder="docker-username" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dockerToken">Access Token</Label>
                    <Input id="dockerToken" type="password" placeholder="dckr_pat_..." />
                  </div>
                  <Button variant="outline" size="sm">Подключить</Button>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button>
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить все интеграции
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
