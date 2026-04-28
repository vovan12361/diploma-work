import { useLocation, useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Loader2, Star, MapPin, Briefcase, Users, ArrowLeft, AlertCircle, Mail } from "lucide-react";
import { usersAPI } from "@/lib/api";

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

export function StudentLeaderProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { leaderId } = useParams<{ leaderId: string }>();
  const isCompanyView = location.pathname.startsWith("/company");
  const backLink = isCompanyView ? "/company/leaders" : "/student/team";
  const messagesLink = isCompanyView ? "/company/messages" : "/student/messages";

  const {
    data: user,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["leader-profile", leaderId],
    queryFn: () => usersAPI.getById(leaderId as string),
    enabled: !!leaderId,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!leaderId || error || !user) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
            <h2 className="mb-2 text-xl font-semibold">Профиль не найден</h2>
            <p className="mb-6 text-sm text-muted-foreground">Пользователь не существует или недоступен.</p>
            <Button onClick={() => navigate(backLink)}>Вернуться назад</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <Button variant="ghost" onClick={() => navigate(backLink)}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Назад к подбору
      </Button>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            <Avatar className="w-28 h-28">
              <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl">
                {getInitials(user.full_name, user.email)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold">{user.full_name || "Без имени"}</h1>
                  <p className="text-muted-foreground mt-1">{roleLabel(user.role)}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => navigate(messagesLink)}>
                    <Mail className="w-4 h-4 mr-2" />
                    Связаться
                  </Button>
                  <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => navigate(messagesLink)}>
                    {isCompanyView ? "Пригласить в проект" : "Пригласить в команду"}
                  </Button>
                </div>
              </div>

              <div className="grid md:grid-cols-4 gap-4 mt-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Star className="w-5 h-5 text-yellow-400" />
                  <span>Профиль активен</span>
                </div>
                {user.location ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-5 h-5" />
                    <span>{user.location}</span>
                  </div>
                ) : null}
                {typeof user.experience_years === "number" ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Briefcase className="w-5 h-5" />
                    <span>{user.experience_years} лет опыта</span>
                  </div>
                ) : null}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-5 h-5" />
                  <span>{roleLabel(user.role)}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">{user.email}</Badge>
                <Badge variant="outline">ID: {String(user.id).slice(0, 8)}</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>О пользователе</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {user.bio || "Пользователь пока не добавил описание профиля."}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Контакты</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium">{user.email}</span>
              </div>
              {user.github_url ? (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">GitHub</span>
                  <span className="font-medium">{user.github_url}</span>
                </div>
              ) : null}
              {user.gitlab_url ? (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">GitLab</span>
                  <span className="font-medium">{user.gitlab_url}</span>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
