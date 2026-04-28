import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Search, MapPin, Briefcase, Mail, Loader2 } from "lucide-react";
import { searchAPI } from "@/lib/api";

function getInitials(fullName?: string, email?: string) {
  if (fullName) {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return fullName.slice(0, 2).toUpperCase();
  }
  return (email || "U").slice(0, 2).toUpperCase();
}

function roleLabel(role?: string) {
  if (role === "mentor") return "Ментор";
  if (role === "company") return "Компания";
  return "Студент";
}

export function ClientFindDevelopers() {
  const navigate = useNavigate();
  const location = useLocation();
  const isCompanyView = location.pathname.startsWith("/company") || location.pathname.startsWith("/client");

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "student" | "mentor">(
    isCompanyView ? "student" : "all",
  );

  const { data, isLoading, isError } = useQuery({
    queryKey: ["team-search-users", searchQuery, roleFilter],
    queryFn: () =>
      searchAPI.users({
        role: roleFilter === "all" ? undefined : roleFilter,
        keyword: searchQuery.trim() || undefined,
        limit: 100,
      }),
  });

  const users = data?.data || [];

  const filteredUsers = useMemo(() => {
    if (isCompanyView) {
      return users.filter((user: any) => user.role === "student" || user.role === "mentor");
    }
    return users.filter((user: any) => user.role === "student" || user.role === "mentor");
  }, [isCompanyView, users]);

  const mentorCount = filteredUsers.filter((user: any) => user.role === "mentor").length;
  const studentCount = filteredUsers.filter((user: any) => user.role === "student").length;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{isCompanyView ? "Найти руководителя" : "Найти команду"}</h1>
        <p className="text-muted-foreground mt-1">
          {isCompanyView
            ? "Реальный список пользователей платформы с актуальными профилями"
            : "Подбирайте участников из зарегистрированных пользователей платформы"}
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Студенты</div>
            <div className="text-2xl font-semibold">{studentCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Менторы</div>
            <div className="text-2xl font-semibold">{mentorCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Всего найдено</div>
            <div className="text-2xl font-semibold">{filteredUsers.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Поиск по имени или email..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </div>
            </div>

            <Select value={roleFilter} onValueChange={(value) => setRoleFilter(value as "all" | "student" | "mentor") }>
              <SelectTrigger>
                <SelectValue placeholder="Роль" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все роли</SelectItem>
                <SelectItem value="student">Студенты</SelectItem>
                <SelectItem value="mentor">Менторы</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Не удалось загрузить список пользователей.
          </CardContent>
        </Card>
      ) : filteredUsers.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Ничего не найдено. Попробуйте изменить параметры поиска.
          </CardContent>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {filteredUsers.map((user: any) => (
            <Card key={user.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xl">
                      {getInitials(user.full_name, user.email)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg">{user.full_name || "Без имени"}</h3>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                      <Badge variant="outline">{roleLabel(user.role)}</Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted-foreground">
                      {user.location ? (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          <span>{user.location}</span>
                        </div>
                      ) : null}
                      {typeof user.experience_years === "number" ? (
                        <div className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          <span>{user.experience_years} лет опыта</span>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground min-h-10">
                  {user.bio || "Пользователь еще не заполнил описание профиля."}
                </p>

                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    size="sm"
                    onClick={() => navigate(isCompanyView ? "/company/messages" : "/student/messages")}
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Написать
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(isCompanyView ? `/company/leaders/${user.id}` : `/student/leaders/${user.id}`)}
                  >
                    Профиль
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
