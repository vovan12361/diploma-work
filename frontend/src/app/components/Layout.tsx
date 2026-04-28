import { Outlet, Link, useLocation } from "react-router";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  MessageSquare,
  Settings,
  Search,
  Bell,
  User,
  GitBranch,
  UserCog,
  BarChart3,
  CheckSquare,
} from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Badge } from "./ui/badge";
import { ThemeToggleButton } from "./ThemeToggleButton";
import { useAuth } from "../contexts/AuthContext";

interface LayoutProps {
  role: "company" | "student" | "admin";
}

export function Layout({ role }: LayoutProps) {
  const location = useLocation();
  const { user, logout } = useAuth();

  const basePath = location.pathname.startsWith("/developer")
    ? "/developer"
    : location.pathname.startsWith("/client")
    ? "/client"
    : `/${role}`;

  const getNavigationItems = () => {
    if (role === "company") {
      return [
        { icon: LayoutDashboard, label: "Дашборд", path: basePath },
        { icon: FolderKanban, label: "Проекты", path: `${basePath}/projects` },
        { icon: Search, label: "Найти руководителя", path: `${basePath}/leaders` },
        { icon: MessageSquare, label: "Сообщения", path: `${basePath}/messages`, badge: 3 },
        { icon: Settings, label: "Настройки", path: `${basePath}/settings` },
      ];
    }
    
    if (role === "student") {
      return [
        { icon: LayoutDashboard, label: "Дашборд", path: basePath },
        { icon: FolderKanban, label: "Мои стартапы", path: `${basePath}/projects` },
        { icon: CheckSquare, label: "Мои задачи", path: `${basePath}/work` },
        { icon: Users, label: "Команда", path: `${basePath}/team` },
        { icon: GitBranch, label: "Интеграции", path: `${basePath}/integrations` },
        { icon: MessageSquare, label: "Сообщения", path: `${basePath}/messages` },
        { icon: Settings, label: "Настройки", path: `${basePath}/settings` },
        { icon: User, label: "Профиль", path: `${basePath}/profile` },
      ];
    }
    
    // admin
    return [
      { icon: LayoutDashboard, label: "Дашборд", path: basePath },
      { icon: UserCog, label: "Пользователи", path: `${basePath}/users` },
      { icon: FolderKanban, label: "Проекты", path: `${basePath}/projects` },
      { icon: BarChart3, label: "Аналитика", path: `${basePath}/analytics` },
      { icon: Settings, label: "Настройки", path: `${basePath}/settings` },
    ];
  };

  const navigationItems = getNavigationItems();

  const getRoleName = () => {
    if (user?.full_name) return user.full_name;
    if (role === "company") return "Компания";
    if (role === "student") return "Студент";
    return "Администратор";
  };

  const getRoleInitial = () => {
    if (user?.full_name) {
      const parts = user.full_name.trim().split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      }
      return user.full_name.slice(0, 2).toUpperCase();
    }
    if (role === "company") return "К";
    if (role === "student") return "С";
    return "А";
  };

  return (
    <div className={`${role}-page min-h-screen bg-background text-foreground`}>
      {/* Top Navigation Bar */}
      <div className="sticky top-0 z-50 border-b bg-card border-border">
        <div className="flex h-16 items-center px-6 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-white">
              S
            </div>
            <span>
              StartupTeam
            </span>
          </Link>

          {/* Search */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                'text-muted-foreground'
              }`} />
              <Input
                placeholder="Поиск проектов, команд, студентов..."
                className="pl-10"
              />
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <ThemeToggleButton
              variant="ghost"
              size="icon"
              moonClassName="w-5 h-5"
              sunClassName="w-5 h-5"
            />

            {/* Notifications */}
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="flex items-center gap-2"
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-medium">
                    {getRoleInitial()}
                  </div>
                  <span>
                    {getRoleName()}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align="end" 
                className="w-56"
              >
                <DropdownMenuLabel>
                  Мой аккаунт
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link
                    to={
                      role === "company"
                        ? "/company/profile"
                        : role === "student"
                        ? "/student/profile"
                        : "/admin/settings"
                    }
                  >
                    <User className="w-4 h-4 mr-2" />
                    Профиль
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    to={
                      role === "company"
                        ? "/company/settings"
                        : role === "student"
                        ? "/student/settings"
                        : "/admin/settings"
                    }
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Настройки
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={(event) => {
                    event.preventDefault();
                    logout();
                  }}
                >
                  Выход
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar Navigation */}
        <aside className="w-64 min-h-[calc(100vh-4rem)] border-r bg-card border-border">
          <nav className="p-4 space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors relative ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-accent dark:text-indigo-400'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <Badge 
                      variant="secondary" 
                      className="ml-auto"
                    >
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
