import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Separator } from "../../components/ui/separator";
import { Star, MapPin, Briefcase, Trophy, Users, ArrowLeft } from "lucide-react";
import { Link, useLocation } from "react-router";

const leader = {
  name: "Алексей Петров",
  role: "Student Project Lead",
  rating: 4.9,
  location: "Москва, Россия",
  successfulStartups: 3,
  teamsLed: 5,
  commercialProjects: 2,
  bio: "Руководитель студенческих команд, запускал стартапы в акселераторе и работал с коммерческими задачами.",
  cases: [
    { name: "CampusPay", result: "MVP + 3 пилота" },
    { name: "StudyFlow", result: "1k активных пользователей" },
    { name: "EventLoop", result: "Победитель демо дня" },
  ],
};

export function StudentLeaderProfile() {
  const location = useLocation();
  const isCompanyView = location.pathname.startsWith("/company");
  const backLink = isCompanyView ? "/company/leaders" : "/student/team";

  return (
    <div className="p-6 space-y-6">
      <Button variant="ghost" asChild>
        <Link to={backLink}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Назад к подбору
        </Link>
      </Button>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            <Avatar className="w-28 h-28">
              <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl">
                АП
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold">{leader.name}</h1>
                  <p className="text-muted-foreground mt-1">{leader.role}</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline">
                      {isCompanyView ? "Запросить лидера" : "Связаться"}
                    </Button>
                    <Button className="bg-indigo-600 hover:bg-indigo-700">
                      {isCompanyView ? "Пригласить в проект" : "Пригласить в команду"}
                    </Button>
                </div>
              </div>

              <div className="grid md:grid-cols-4 gap-4 mt-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Star className="w-5 h-5 text-yellow-400" />
                  <span className="font-semibold text-foreground">{leader.rating}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="w-5 h-5" />
                  <span>{leader.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-5 h-5" />
                  <span>{leader.teamsLed} команд</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Briefcase className="w-5 h-5" />
                  <span>{leader.commercialProjects} коммерч. проекта</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">{leader.successfulStartups} успешных стартапа</Badge>
                <Badge variant="outline">Лидер акселератора</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>О руководителе</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{leader.bio}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Кейсы</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {leader.cases.map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-muted-foreground">{item.result}</div>
                  </div>
                  <Trophy className="w-5 h-5 text-yellow-500" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Роли</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Лидер</span>
                <Badge>Активен</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Участник</span>
                <Badge variant="secondary">Доступен</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Рекомендации</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-lg border border-border p-3 text-sm">
                "Сильный лидер, держит дедлайны и команду." — Mentor Lab
              </div>
              <div className="rounded-lg border border-border p-3 text-sm">
                "Готов к коммерческим задачам." — Product Office
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
