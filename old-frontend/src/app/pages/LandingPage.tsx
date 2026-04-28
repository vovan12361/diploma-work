import { Link } from "react-router";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "../components/ui/tooltip";
import { useTheme } from "../contexts/ThemeContext";
import { ThemeToggleButton } from "../components/ThemeToggleButton";
import {
  Users,
  Code,
  Rocket,
  GitBranch,
  Shield,
  Cloud,
  Github,
  Database,
  Package,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export function LandingPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const successStories = [
    {
      name: "CampusPay",
      stage: "MVP",
      mrr: "45k ₽",
      traction: "1.2k users",
      result: "3 пилота",
    },
    {
      name: "StudyFlow",
      stage: "Growth",
      mrr: "90k ₽",
      traction: "2.8k users",
      result: "Партнер с университетом",
    },
    {
      name: "EventLoop",
      stage: "Prototype",
      mrr: "20k ₽",
      traction: "700 users",
      result: "Победа на демо дне",
    },
  ];
  const stageDescriptions: Record<string, string> = {
    MVP: "MVP — минимально жизнеспособный продукт",
    Prototype: "Prototype — ранний прототип продукта",
    Growth: "Growth — стадия масштабирования",
  };

  return (
    <div className="landing-page min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-white">
              S
            </div>
            <span className="text-slate-900">StartupTeam</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <a href="#how-it-works" className="text-slate-600 hover:text-slate-900">Как это работает</a>
            <a href="#features" className="text-slate-600 hover:text-slate-900">Возможности</a>
            <a href="#success" className="text-slate-600 hover:text-slate-900">Успешные стартапы</a>
            <a href="#integrations" className="text-slate-600 hover:text-slate-900">Интеграции</a>
            <a href="#roles" className="text-slate-600 hover:text-slate-900">Аудитории</a>
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggleButton variant="outline" size="icon" />
            <Button variant="ghost" asChild>
              <Link to="/login">Вход</Link>
            </Button>
            <Button asChild>
              <Link to="/register">Регистрация</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl font-bold text-slate-900 mb-6 leading-tight">
              Студенческий акселератор для команд и аутсорс-проектов
            </h1>
            <p className="text-xl text-slate-600 mb-8">
              Студенты запускают стартапы и собирают команды.
              Компании размещают аутсорс-проекты и выбирают руководителей с успешными студенческими кейсами.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" asChild className="bg-indigo-600 hover:bg-indigo-700">
                <Link to="/register?role=company">
                  <Users className="w-5 h-5 mr-2" />
                  Разместить аутсорс-проект
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/register?role=student">
                  <Code className="w-5 h-5 mr-2" />
                  Присоединиться как студент
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className={`rounded-2xl p-8 aspect-square flex items-center justify-center ${isDark ? "bg-gradient-to-br from-slate-800 to-slate-700" : "bg-gradient-to-br from-indigo-100 to-purple-100"}`}>
              <div className="grid grid-cols-3 gap-4">
                <div className={`new-project-card col-span-3 rounded-xl p-6 shadow-lg ${isDark ? "bg-slate-900 border border-slate-700" : "bg-white"}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                      <Rocket className="w-6 h-6 text-white" />
                    </div>
                    <div className={isDark ? "text-sm font-semibold text-slate-100" : "text-sm font-semibold text-slate-900"}>Команда формируется</div>
                  </div>
                  <div className={isDark ? "space-y-2 text-xs text-slate-300" : "space-y-2 text-xs text-slate-600"}>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Product / Analyst</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Frontend Developer</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 border-2 rounded-full ${isDark ? "border-slate-500" : "border-slate-300"}`} />
                      <span>UX/UI Designer</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-slate-100 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Как это работает</h2>
            <p className="text-lg text-slate-600">Студенты и компании двигаются по одной понятной воронке</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <Rocket className="w-6 h-6 text-indigo-600" />
                </div>
                <CardTitle>1. Опубликуйте идею или задачу</CardTitle>
                <CardDescription>
                  Стартап студента или аутсорс-проект компании
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <CardTitle>2. Соберите команду</CardTitle>
                <CardDescription>
                  Матчинг по навыкам, ролям и формату участия
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Code className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle>3. Акселератор и запуск</CardTitle>
                <CardDescription>
                  Менторство, контроль прогресса, демо дни и рост стартапа
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Возможности платформы</h2>
            <p className="text-lg text-slate-600">От идеи и подбора команды до релиза и роста</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <Users className="w-8 h-8 text-indigo-600 mb-3" />
                <CardTitle>Team matching</CardTitle>
                <CardDescription>
                  Подбор студентов по навыкам, ролям и целям
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Code className="w-8 h-8 text-purple-600 mb-3" />
                <CardTitle>Outsource marketplace</CardTitle>
                <CardDescription>
                  Компании размещают задачи, лидеры и команды берут в работу
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Rocket className="w-8 h-8 text-blue-600 mb-3" />
                <CardTitle>Accelerator track</CardTitle>
                <CardDescription>
                  Трекинг, демо дни, менторы, milestones и рост проекта
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <GitBranch className="w-8 h-8 text-orange-600 mb-3" />
                <CardTitle>Интеграции</CardTitle>
                <CardDescription>
                  Git, CI/CD и облака для стабильного выпуска
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Cloud className="w-8 h-8 text-cyan-600 mb-3" />
                <CardTitle>Team workspace</CardTitle>
                <CardDescription>
                  Канбан, задачи, чаты и совместная работа
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="w-8 h-8 text-green-600 mb-3" />
                <CardTitle>Безопасность и модерация</CardTitle>
                <CardDescription>
                  Защита данных, верификация компаний и проектов
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section id="success" className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Успешные стартапы</h2>
            <p className="text-lg text-slate-600">Лучшие кейсы студентов акселератора</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {successStories.map((story) => (
              <Card key={story.name} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle>{story.name}</CardTitle>
                  <CardDescription>{story.result}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    {stageDescriptions[story.stage] ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge variant="secondary" className="cursor-help">
                            {story.stage}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent>{stageDescriptions[story.stage]}</TooltipContent>
                      </Tooltip>
                    ) : (
                      <Badge variant="secondary">{story.stage}</Badge>
                    )}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-sm text-muted-foreground cursor-help">MRR</span>
                      </TooltipTrigger>
                      <TooltipContent>MRR — ежемесячная повторяющаяся выручка</TooltipContent>
                    </Tooltip>
                    <span className="text-sm font-medium">{story.mrr}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">{story.traction}</div>
                  <Button variant="outline" className="w-full">Смотреть кейс</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section id="integrations" className="bg-slate-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Интеграции</h2>
            <p className="text-lg text-slate-300">Работайте с вашими любимыми инструментами</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-slate-800 rounded-lg flex items-center justify-center">
                <GitBranch className="w-8 h-8 text-orange-500" />
              </div>
              <span className="text-sm font-medium">GitLab</span>
            </div>

            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-slate-800 rounded-lg flex items-center justify-center">
                <Cloud className="w-8 h-8 text-yellow-500" />
              </div>
              <span className="text-sm font-medium">Yandex.Cloud</span>
            </div>

            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-slate-800 rounded-lg flex items-center justify-center">
                <Package className="w-8 h-8 text-blue-500" />
              </div>
              <span className="text-sm font-medium">Docker</span>
            </div>

            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-slate-800 rounded-lg flex items-center justify-center">
                <Database className="w-8 h-8 text-blue-400" />
              </div>
              <span className="text-sm font-medium">Kubernetes</span>
            </div>

            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-slate-800 rounded-lg flex items-center justify-center">
                <Github className="w-8 h-8 text-white" />
              </div>
              <span className="text-sm font-medium">GitHub</span>
            </div>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Для кого эта платформа</h2>
            <p className="text-lg text-slate-600">Студенты, компании и акселератор в одном пространстве</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-indigo-500 transition-colors">
              <CardHeader>
                <Users className="w-12 h-12 text-indigo-600 mb-4" />
                <CardTitle>Компания</CardTitle>
                <CardDescription className="text-base">
                  Размещайте аутсорс-проекты, находите руководителей и контролируйте результат.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline" asChild>
                  <Link to="/register?role=company">
                    Разместить аутсорс-проект
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-purple-500 transition-colors">
              <CardHeader>
                <Code className="w-12 h-12 text-purple-600 mb-4" />
                <CardTitle>Студент</CardTitle>
                <CardDescription className="text-base">
                  Запускайте стартапы, будьте руководителем или участником команды и развивайтесь в акселераторе.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline" asChild>
                  <Link to="/register?role=student">
                    Создать профиль студента
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-green-500 transition-colors">
              <CardHeader>
                <Shield className="w-12 h-12 text-green-600 mb-4" />
                <CardTitle>Администратор</CardTitle>
                <CardDescription className="text-base">
                  Управление пользователями, модерация проектов, аналитика платформы и контроль системных интеграций.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline" asChild>
                  <Link to="/admin">
                    Панель администратора
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 font-bold text-xl mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  S
                </div>
                <span>StartupTeam</span>
              </div>
              <p className="text-slate-400 text-sm">
                Платформа для студенческих команд, стартапов и аутсорс проектов
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Продукт</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#features" className="hover:text-white">Возможности</a></li>
                <li><a href="#integrations" className="hover:text-white">Интеграции</a></li>
                <li><a href="#" className="hover:text-white">Документация</a></li>
                <li><a href="#" className="hover:text-white">API</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Компания</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white">О нас</a></li>
                <li><a href="#" className="hover:text-white">Блог</a></li>
                <li><a href="#" className="hover:text-white">Карьера</a></li>
                <li><a href="#" className="hover:text-white">Контакты</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Правовая информация</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white">Политика конфиденциальности</a></li>
                <li><a href="#" className="hover:text-white">Условия использования</a></li>
                <li><a href="#" className="hover:text-white">Лицензия</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm text-slate-400">
            © 2026 StartupTeam. Дипломный проект - платформа для студенческих команд и аутсорс проектов.
          </div>
        </div>
      </footer>
    </div>
  );
}
