import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Plus, Users, FolderKanban, MessageSquare } from "lucide-react";
import { Link } from "react-router";
import { useTheme } from "../contexts/ThemeContext";

interface QuickActionsProps {
  role: "company" | "student" | "admin";
}

export function QuickActions({ role }: QuickActionsProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const getActions = () => {
    if (role === "company") {
      return [
        {
          icon: Plus,
          label: "Разместить аутсорс",
          description: "Коммерческий проект",
          href: "/company/projects",
          color: "indigo",
        },
        {
          icon: Users,
          label: "Найти руководителя",
          description: "Лидеры студ. проектов",
          href: "/company/leaders",
          color: "purple",
        },
        {
          icon: MessageSquare,
          label: "Сообщения",
          description: "Новые чаты",
          href: "/company/messages",
          color: "blue",
        },
      ];
    }

    if (role === "student") {
      return [
        {
          icon: Plus,
          label: "Создать стартап",
          description: "Идея и команда",
          href: "/student/projects",
          color: "indigo",
        },
        {
          icon: Users,
          label: "Найти команду",
          description: "Подбор участников",
          href: "/student/team",
          color: "purple",
        },
        {
          icon: FolderKanban,
          label: "Мои задачи",
          description: "Работа в командах",
          href: "/student/work",
          color: "purple",
        },
      ];
    }

    return [
      {
        icon: Users,
        label: "Управление",
        description: "Пользователи",
        href: "/admin/users",
        color: "indigo",
      },
      {
        icon: FolderKanban,
        label: "Проекты",
        description: "Модерация",
        href: "/admin/projects",
        color: "purple",
      },
    ];
  };

  const actions = getActions();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <Link key={action.label} to={action.href}>
            <Card className={`hover:shadow-lg transition-all cursor-pointer group ${
              isDark ? "bg-slate-900 border-slate-800 hover:border-slate-700" : "hover:border-indigo-200"
            }`}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    isDark 
                      ? "bg-slate-800 group-hover:bg-slate-700" 
                      : `bg-${action.color}-50 group-hover:bg-${action.color}-100`
                  } transition-colors`}>
                    <Icon className={`w-6 h-6 ${
                      isDark ? "text-indigo-400" : `text-${action.color}-600`
                    }`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-semibold mb-1 ${
                      isDark ? "text-slate-100" : "text-slate-900"
                    }`}>
                      {action.label}
                    </h3>
                    <p className={`text-sm ${
                      isDark ? "text-slate-400" : "text-slate-600"
                    }`}>
                      {action.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
