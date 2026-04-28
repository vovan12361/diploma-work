import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Separator } from "../../components/ui/separator";
import { Calendar, DollarSign, ClipboardList, ShieldCheck, Target, Users } from "lucide-react";

const outsourceProject = {
  id: "cp-21",
  name: "Retail Analytics",
  status: "Открыт",
  budget: "900,000 ₽",
  deadline: "30.06.2026",
  format: "Fixed price",
  stack: ["React", "Python", "PostgreSQL", "Airflow"],
  owner: "Компания: DataRetail",
  summary: "Платформа аналитики продаж и прогноза спроса для сети магазинов.",
  goals: [
    "Интеграция 4 источников данных",
    "Витрина показателей для 5 отделов",
    "Прогноз спроса на 12 недель",
  ],
  deliverables: [
    "MVP дашбордов и ETL",
    "Документация и обучение",
    "Исходный код + CI/CD",
  ],
  criteria: [
    "Опыт в аналитике и data pipelines",
    "Успешные студенческие проекты",
    "Коммуникация и регулярные апдейты",
  ],
};

export function CompanyOutsourceDetails() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-bold">{outsourceProject.name}</h1>
            <Badge>{outsourceProject.status}</Badge>
            <Badge variant="secondary">Аутсорс-проект</Badge>
          </div>
          <p className="text-muted-foreground mt-2">{outsourceProject.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline">Сформировать шортлист</Button>
          <Button className="bg-indigo-600 hover:bg-indigo-700">Пригласить руководителя</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Бриф проекта</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{outsourceProject.summary}</p>
              <Separator />
              <div className="grid md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Бюджет</div>
                    <div className="font-semibold">{outsourceProject.budget}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-indigo-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Срок</div>
                    <div className="font-semibold">{outsourceProject.deadline}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <ClipboardList className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="text-sm text-muted-foreground">Формат</div>
                    <div className="font-semibold">{outsourceProject.format}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Цели и ожидаемые результаты</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {outsourceProject.goals.map((goal) => (
                <div key={goal} className="flex items-start gap-3">
                  <Target className="w-4 h-4 text-indigo-600 mt-1" />
                  <span className="text-sm">{goal}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Результаты</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {outsourceProject.deliverables.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-green-600 mt-1" />
                  <span className="text-sm">{item}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Технологический стек</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {outsourceProject.stack.map((tech) => (
                <Badge key={tech} variant="outline">{tech}</Badge>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Критерии выбора</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {outsourceProject.criteria.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <Users className="w-4 h-4 text-muted-foreground mt-1" />
                  <span className="text-sm">{item}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
