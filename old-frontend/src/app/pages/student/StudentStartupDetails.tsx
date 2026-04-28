import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Progress } from "../../components/ui/progress";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Separator } from "../../components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../components/ui/tooltip";
import { Calendar, Users, Target, Rocket, CheckCircle2, Flag, Star } from "lucide-react";

const startup = {
  id: "st-01",
  name: "CampusPay",
  tagline: "Cashless payments for campus life",
  status: "В акселераторе",
  stage: "MVP",
  cohort: "Весна 2026",
  location: "Москва",
  owner: "Алексей Петров",
  progress: 62,
  teamSize: 5,
  timeline: "Май 2026",
  traction: {
    users: 1200,
    mrr: "45k ₽",
    pilots: 3,
  },
  rolesNeeded: [
    { role: "Product Analyst", level: "part-time" },
    { role: "Frontend", level: "core" },
    { role: "Mobile", level: "part-time" },
  ],
  milestones: [
    { title: "Problem interviews", status: "done" },
    { title: "MVP build", status: "in-progress" },
    { title: "Pilot rollout", status: "todo" },
  ],
  team: [
    { name: "Алексей П.", role: "Lead", initials: "АП" },
    { name: "Мария С.", role: "Backend", initials: "МС" },
    { name: "Иван К.", role: "DevOps", initials: "ИК" },
    { name: "Елена В.", role: "Design", initials: "ЕВ" },
  ],
};

export function StudentStartupDetails() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-bold">{startup.name}</h1>
            <Badge>{startup.status}</Badge>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="secondary" className="cursor-help">
                  {startup.stage}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>MVP — минимально жизнеспособный продукт</TooltipContent>
            </Tooltip>
          </div>
          <p className="text-muted-foreground mt-2">{startup.tagline}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline">Пригласить участника</Button>
          <Button variant="outline">Редактировать стартап</Button>
          <Button className="bg-indigo-600 hover:bg-indigo-700">Отправить апдейт</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Обзор стартапа</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-indigo-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Цель</div>
                    <div className="font-semibold">Оплата на кампусе</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Rocket className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Когорты</div>
                    <div className="font-semibold">{startup.cohort}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Демо день</div>
                    <div className="font-semibold">{startup.timeline}</div>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Прогресс</span>
                  <span className="font-semibold">{startup.progress}%</span>
                </div>
                <Progress value={startup.progress} />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <Card className="bg-muted border-border">
                  <CardContent className="p-4">
                    <div className="text-xs text-muted-foreground">Активные пользователи</div>
                    <div className="text-xl font-semibold">{startup.traction.users}</div>
                  </CardContent>
                </Card>
                <Card className="bg-muted border-border">
                  <CardContent className="p-4">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="text-xs text-muted-foreground cursor-help">MRR</div>
                      </TooltipTrigger>
                      <TooltipContent>MRR — ежемесячная повторяющаяся выручка</TooltipContent>
                    </Tooltip>
                    <div className="text-xl font-semibold">{startup.traction.mrr}</div>
                  </CardContent>
                </Card>
                <Card className="bg-muted border-border">
                  <CardContent className="p-4">
                    <div className="text-xs text-muted-foreground">Пилоты</div>
                    <div className="text-xl font-semibold">{startup.traction.pilots}</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Roadmap</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {startup.milestones.map((milestone) => (
                <div key={milestone.title} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    {milestone.status === "done" ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : milestone.status === "in-progress" ? (
                      <Flag className="w-5 h-5 text-blue-500" />
                    ) : (
                      <Flag className="w-5 h-5 text-muted-foreground" />
                    )}
                    <span className="font-medium">{milestone.title}</span>
                  </div>
                  <Badge variant={milestone.status === "done" ? "default" : "secondary"}>
                    {milestone.status === "done" ? "Готово" : milestone.status === "in-progress" ? "В работе" : "План"}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Команда</CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {startup.team.map((member) => (
                <div key={member.name} className="flex items-center gap-3 rounded-lg border border-border p-3">
                  <Avatar>
                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                      {member.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{member.name}</div>
                    <div className="text-sm text-muted-foreground">{member.role}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ключевые параметры</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Локация</span>
                <span className="font-medium">{startup.location}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Руководитель</span>
                <span className="font-medium">{startup.owner}</span>
              </div>
              <div className="text-xs text-muted-foreground">
                Роль руководителя назначается автоматически при создании стартапа
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Команда</span>
                <span className="font-medium">{startup.teamSize} человек</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Нужные роли</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {startup.rolesNeeded.map((role) => (
                <div key={role.role} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <div className="font-medium">{role.role}</div>
                    <div className="text-xs text-muted-foreground">{role.level}</div>
                  </div>
                  <Badge variant="outline">Открыта</Badge>
                </div>
              ))}
              <Button variant="outline" className="w-full">Открыть роли</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Рейтинг стартапа</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-400" />
                <span className="font-semibold">4.7 / 5</span>
              </div>
              <p className="text-sm text-muted-foreground">Оценка менторов и участников акселератора</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
