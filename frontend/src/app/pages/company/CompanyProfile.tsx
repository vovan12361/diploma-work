import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../../components/ui/badge";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Separator } from "../../components/ui/separator";
import { Building2, Mail, MapPin, ShieldCheck, Users } from "lucide-react";

const company = {
  name: "DataRetail",
  industry: "Retail Analytics",
  location: "Москва, Россия",
  size: "50-100 сотрудников",
  email: "contact@dataretail.ru",
  verified: true,
  description: "Компания разрабатывает решения в области аналитики продаж для ритейла.",
  highlights: ["5+ лет на рынке", "12 коммерческих проектов", "Акселераторский партнер"],
  projects: [
    { name: "Retail Analytics", status: "Открыт" },
    { name: "Promo Insights", status: "В работе" },
  ],
};

export function CompanyProfile() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="w-16 h-16">
            <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xl">
              DR
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold">{company.name}</h1>
              {company.verified && <Badge variant="default">Verified</Badge>}
            </div>
            <p className="text-muted-foreground">{company.industry}</p>
          </div>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700">Редактировать профиль</Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>О компании</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{company.description}</p>
              <Separator />
              <div className="grid md:grid-cols-3 gap-4">
                {company.highlights.map((item) => (
                  <div key={item} className="rounded-lg border border-border p-3 text-sm font-medium">
                    {item}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Активные аутсорс-проекты</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {company.projects.map((project) => (
                <div key={project.name} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <div className="font-medium">{project.name}</div>
                    <div className="text-xs text-muted-foreground">{project.status}</div>
                  </div>
                  <Badge variant="outline">Открыть</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Контакты</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <span>{company.size}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span>{company.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span>{company.email}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Статус</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                <span>Компания верифицирована</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span>Коммерческие проекты активны</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
