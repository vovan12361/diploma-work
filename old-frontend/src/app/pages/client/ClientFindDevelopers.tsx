import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Search, Star, MapPin, Briefcase, GitBranch, Mail, Trophy } from "lucide-react";
import { Link, useLocation } from "react-router";

const mockDevelopers = [
  {
    id: 1,
    name: "Алексей Петров",
    role: "Frontend Developer",
    projectRole: "leader",
    stacks: ["React", "TypeScript", "Tailwind CSS"],
    tags: ["frontend", "product"],
    experience: 5,
    rating: 4.9,
    projects: 23,
    successfulStartups: 3,
    leaderScore: 92,
    location: "Москва",
    availability: "Доступен",
    github: "github.com/alexdev"
  },
  {
    id: 2,
    name: "Мария Сидорова",
    role: "Backend Developer",
    projectRole: "contributor",
    stacks: ["Node.js", "Python", "PostgreSQL"],
    tags: ["backend", "data"],
    experience: 4,
    rating: 4.8,
    projects: 18,
    successfulStartups: 1,
    leaderScore: 71,
    location: "Санкт-Петербург",
    availability: "Доступен",
    github: "github.com/mariadev"
  },
  {
    id: 3,
    name: "Иван Козлов",
    role: "DevOps Engineer",
    projectRole: "leader",
    stacks: ["Docker", "Kubernetes", "CI/CD"],
    tags: ["devops", "infra"],
    experience: 6,
    rating: 5.0,
    projects: 31,
    successfulStartups: 4,
    leaderScore: 96,
    location: "Казань",
    availability: "Занят",
    github: "github.com/ivanops"
  },
  {
    id: 4,
    name: "Елена Волкова",
    role: "UI/UX Designer",
    projectRole: "contributor",
    stacks: ["Figma", "Adobe XD", "Design Systems"],
    tags: ["design", "ux"],
    experience: 3,
    rating: 4.7,
    projects: 15,
    successfulStartups: 2,
    leaderScore: 78,
    location: "Новосибирск",
    availability: "Доступен",
    github: "github.com/elenadesign"
  },
  {
    id: 5,
    name: "Дмитрий Новиков",
    role: "Full Stack Developer",
    projectRole: "leader",
    stacks: ["React", "Django", "AWS"],
    tags: ["fullstack", "product"],
    experience: 7,
    rating: 4.9,
    projects: 42,
    successfulStartups: 5,
    leaderScore: 98,
    location: "Екатеринбург",
    availability: "Доступен",
    github: "github.com/dmitryfs"
  },
  {
    id: 6,
    name: "Анна Смирнова",
    role: "Mobile Developer",
    projectRole: "contributor",
    stacks: ["React Native", "Flutter", "Firebase"],
    tags: ["mobile", "frontend"],
    experience: 4,
    rating: 4.8,
    projects: 20,
    successfulStartups: 2,
    leaderScore: 80,
    location: "Москва",
    availability: "Доступен",
    github: "github.com/annamobile"
  },
];

export function ClientFindDevelopers() {
  const [searchQuery, setSearchQuery] = useState("");
  const [stackFilter, setStackFilter] = useState("all");
  const [experienceFilter, setExperienceFilter] = useState("all");
  const location = useLocation();
  const isCompanyView = location.pathname.startsWith("/company") || location.pathname.startsWith("/client");
  const [roleFilter, setRoleFilter] = useState(isCompanyView ? "leader" : "contributor");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [successFilter, setSuccessFilter] = useState("all");
  const leaderCount = mockDevelopers.filter((d) => d.projectRole === "leader").length;
  const contributorCount = mockDevelopers.filter((d) => d.projectRole === "contributor").length;
  const availableCount = mockDevelopers.filter((d) => d.availability === "Доступен").length;
  const effectiveRoleFilter = isCompanyView ? roleFilter : "contributor";

  const filteredDevelopers = useMemo(() => {
    return mockDevelopers.filter((developer) => {
      const query = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !query ||
        developer.name.toLowerCase().includes(query) ||
        developer.stacks.some((stack) => stack.toLowerCase().includes(query));

      const matchesStack = stackFilter === "all" || developer.tags.includes(stackFilter);

      const matchesExperience =
        experienceFilter === "all" ||
        (experienceFilter === "junior" && developer.experience <= 2) ||
        (experienceFilter === "middle" && developer.experience >= 3 && developer.experience <= 5) ||
        (experienceFilter === "senior" && developer.experience >= 6);

      const matchesRole =
        effectiveRoleFilter === "all" ||
        (effectiveRoleFilter === "leader" && developer.projectRole === "leader") ||
        (effectiveRoleFilter === "contributor" && developer.projectRole === "contributor");

      const matchesAvailability =
        availabilityFilter === "all" ||
        (availabilityFilter === "available" && developer.availability === "Доступен") ||
        (availabilityFilter === "busy" && developer.availability !== "Доступен");

      const matchesSuccess =
        successFilter === "all" ||
        (successFilter === "1-2" && developer.successfulStartups <= 2) ||
        (successFilter === "3-5" && developer.successfulStartups >= 3 && developer.successfulStartups <= 5) ||
        (successFilter === "6+" && developer.successfulStartups >= 6);

      return matchesQuery && matchesStack && matchesExperience && matchesRole && matchesAvailability && matchesSuccess;
    });
  }, [searchQuery, stackFilter, experienceFilter, effectiveRoleFilter, availabilityFilter, successFilter]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">{isCompanyView ? "Найти руководителя" : "Найти команду"}</h1>
        <p className="text-muted-foreground mt-1">
          {isCompanyView
            ? "Подберите руководителя для аутсорс-проекта"
            : "Подберите студентов для стартапа"}
        </p>
      </div>

      {/* Filters */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">
              {isCompanyView ? "Доступные лидеры" : "Доступные участники"}
            </div>
            <div className="text-2xl font-semibold">{isCompanyView ? leaderCount : contributorCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Средний рейтинг</div>
            <div className="text-2xl font-semibold">4.8</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Успешные стартапы</div>
            <div className="text-2xl font-semibold">17</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Сейчас доступны</div>
            <div className="text-2xl font-semibold">{availableCount}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-6 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Поиск по имени, навыкам, ролям..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <Select value={stackFilter} onValueChange={setStackFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Технологии" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все технологии</SelectItem>
                <SelectItem value="frontend">Frontend</SelectItem>
                <SelectItem value="backend">Backend</SelectItem>
                <SelectItem value="devops">DevOps</SelectItem>
                <SelectItem value="mobile">Mobile</SelectItem>
                <SelectItem value="design">Design</SelectItem>
                <SelectItem value="product">Product</SelectItem>
              </SelectContent>
            </Select>

            <Select value={experienceFilter} onValueChange={setExperienceFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Опыт" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Любой опыт</SelectItem>
                <SelectItem value="junior">1-2 года</SelectItem>
                <SelectItem value="middle">3-5 лет</SelectItem>
                <SelectItem value="senior">5+ лет</SelectItem>
              </SelectContent>
            </Select>

            {isCompanyView ? (
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Роль" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все роли</SelectItem>
                  <SelectItem value="leader">Руководитель</SelectItem>
                  <SelectItem value="contributor">Участник</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <div className="flex h-10 items-center justify-between rounded-md border border-border px-3 text-sm text-muted-foreground">
                Роль: Участник
              </div>
            )}

            <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Доступность" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Любая</SelectItem>
                <SelectItem value="available">Доступен</SelectItem>
                <SelectItem value="busy">Занят</SelectItem>
              </SelectContent>
            </Select>

            <Select value={successFilter} onValueChange={setSuccessFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Успешные стартапы" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все</SelectItem>
                <SelectItem value="1-2">1-2</SelectItem>
                <SelectItem value="3-5">3-5</SelectItem>
                <SelectItem value="6+">6+</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="grid lg:grid-cols-2 gap-6">
        {filteredDevelopers.map((developer) => (
          <Card key={developer.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start gap-4">
                <Avatar className="w-16 h-16">
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xl">
                    {developer.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-lg">{developer.name}</h3>
                      <p className="text-sm text-muted-foreground">{developer.role}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge variant={developer.availability === "Доступен" ? "default" : "secondary"}>
                        {developer.availability}
                      </Badge>
                      {developer.projectRole === "leader" ? (
                        <Badge variant="outline" className="text-xs">
                          Руководитель
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">
                          Участник
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{developer.rating}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      <span>{developer.experience} лет</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{developer.location}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    <span>
                      {developer.projectRole === "leader"
                        ? `Лидерский рейтинг ${developer.leaderScore}`
                        : `Потенциал лидера ${developer.leaderScore}`}
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Технологический стек</p>
                <div className="flex flex-wrap gap-2">
                  {developer.stacks.map((stack) => (
                    <Badge key={stack} variant="outline" className="text-xs">
                      {stack}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <GitBranch className="w-4 h-4" />
                  <span className="text-xs">{developer.projects} завершенных проектов</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Trophy className="w-4 h-4 text-yellow-500" />
                  <span className="text-xs">{developer.successfulStartups} стартапа</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1" size="sm">
                  <Mail className="w-4 h-4 mr-2" />
                  Связаться
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link to={isCompanyView ? `/company/leaders/${developer.id}` : `/student/leaders/${developer.id}`}>
                    Профиль
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {filteredDevelopers.length === 0 && (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Ничего не найдено. Попробуйте изменить фильтры.
          </CardContent>
        </Card>
      )}
    </div>
  );
}