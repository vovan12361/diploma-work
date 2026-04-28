import { Link } from "react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Separator } from "../components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import {
  Star,
  MapPin,
  Briefcase,
  GitBranch,
  Github,
  Mail,
  Calendar,
  Award,
  Code,
  ExternalLink,
  ArrowLeft,
} from "lucide-react";

// Mock data
const developerData = {
  id: 1,
  name: "Алексей Петров",
    role: "Student Project Lead",
    avatar: "АП",
    stacks: ["React", "TypeScript", "Node.js", "PostgreSQL", "Docker"],
  experience: 5,
  rating: 4.9,
  reviewsCount: 23,
  projectsCompleted: 23,
  location: "Москва, Россия",
  availability: "Доступен",
  hourlyRate: "$45/час",
  github: "github.com/alexdev",
  gitlab: "gitlab.com/alexdev",
  bio: "Студент и руководитель проекта с опытом запуска стартапов и участием в коммерческих задачах. Специализируюсь на React, Node.js и DevOps практиках. Увлекаюсь чистым кодом и автоматизацией процессов разработки.",
  skills: {
    frontend: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Redux"],
    backend: ["Node.js", "Express", "NestJS", "Python", "Django"],
    database: ["PostgreSQL", "MongoDB", "Redis"],
    devops: ["Docker", "Kubernetes", "GitLab CI/CD", "AWS"],
  },
  portfolio: [
    {
      name: "E-commerce Platform",
      description: "Полнофункциональная платформа электронной коммерции",
      tech: ["React", "Node.js", "PostgreSQL"],
      image: "🛒",
      link: "#",
    },
    {
      name: "Task Management App",
      description: "SaaS приложение для управления задачами",
      tech: ["Next.js", "TypeScript", "Prisma"],
      image: "✅",
      link: "#",
    },
    {
      name: "Social Network",
      description: "Социальная сеть для студентов",
      tech: ["React", "GraphQL", "MongoDB"],
      image: "👥",
      link: "#",
    },
  ],
  reviews: [
    {
      author: "Мария Сидорова",
      rating: 5,
      date: "2026-02-15",
      project: "E-commerce Platform",
      text: "Отличный специалист! Работа выполнена качественно и в срок. Рекомендую!",
    },
    {
      author: "Иван Козлов",
      rating: 5,
      date: "2026-01-20",
      project: "Mobile App Backend",
      text: "Профессионал своего дела. Грамотно настроил CI/CD, код чистый и понятный.",
    },
    {
      author: "Елена Волкова",
      rating: 4.8,
      date: "2025-12-10",
      project: "CRM System",
      text: "Очень довольны результатом. Алексей всегда на связи и оперативно решает вопросы.",
    },
  ],
};

export function DeveloperProfile() {
  return (
    <div className="p-6 space-y-6 bg-background min-h-screen max-w-7xl mx-auto">
      {/* Back Button */}
      <Button variant="ghost" asChild>
        <Link to="/student/team">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Назад к поиску
        </Link>
      </Button>

      {/* Header Section */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            <Avatar className="w-32 h-32">
              <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-4xl">
                {developerData.avatar}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold">{developerData.name}</h1>
                  <p className="text-lg text-muted-foreground mt-1">{developerData.role}</p>
                </div>
                <Badge
                  variant={developerData.availability === "Доступен" ? "default" : "secondary"}
                  className="text-sm"
                >
                  {developerData.availability}
                </Badge>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">{developerData.rating}</span>
                  <span className="text-sm">({developerData.reviewsCount} отзывов)</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Briefcase className="w-5 h-5" />
                  <span>{developerData.experience} лет опыта</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-5 h-5" />
                  <span>{developerData.location}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Award className="w-5 h-5" />
                  <span>{developerData.projectsCompleted} проектов</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {developerData.stacks.map((tech) => (
                  <Badge key={tech} variant="outline">
                    {tech}
                  </Badge>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700">
                  <Mail className="w-4 h-4 mr-2" />
                  Связаться
                </Button>
                <Button size="lg" variant="outline">
                  Пригласить в команду
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href={`https://${developerData.github}`} target="_blank" rel="noopener noreferrer">
                    <Github className="w-4 h-4 mr-2" />
                    GitHub
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href={`https://${developerData.gitlab}`} target="_blank" rel="noopener noreferrer">
                    <GitBranch className="w-4 h-4 mr-2" />
                    GitLab
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="about" className="space-y-6">
        <TabsList>
          <TabsTrigger value="about">О себе</TabsTrigger>
          <TabsTrigger value="skills">Навыки</TabsTrigger>
          <TabsTrigger value="portfolio">Портфолио</TabsTrigger>
          <TabsTrigger value="reviews">Отзывы</TabsTrigger>
        </TabsList>

        {/* About Tab */}
        <TabsContent value="about" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>О студенте</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground leading-relaxed">{developerData.bio}</p>

              <Separator className="my-6" />

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Специализация</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <Code className="w-4 h-4 text-indigo-600" />
                      <span>Full Stack Development</span>
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <Code className="w-4 h-4 text-indigo-600" />
                      <span>React & Node.js</span>
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <Code className="w-4 h-4 text-indigo-600" />
                      <span>DevOps & CI/CD</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Информация</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ставка:</span>
                      <span className="font-medium">{developerData.hourlyRate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Статус:</span>
                      <span className="font-medium text-green-600">{developerData.availability}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Завершено проектов:</span>
                      <span className="font-medium">{developerData.projectsCompleted}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Рейтинг:</span>
                      <span className="font-medium">{developerData.rating} / 5.0</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Skills Tab */}
        <TabsContent value="skills" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Frontend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {developerData.skills.frontend.map((skill) => (
                    <Badge key={skill} variant="outline" className="text-sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Backend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {developerData.skills.backend.map((skill) => (
                    <Badge key={skill} variant="outline" className="text-sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Базы данных</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {developerData.skills.database.map((skill) => (
                    <Badge key={skill} variant="outline" className="text-sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">DevOps</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {developerData.skills.devops.map((skill) => (
                    <Badge key={skill} variant="outline" className="text-sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Portfolio Tab */}
        <TabsContent value="portfolio" className="space-y-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {developerData.portfolio.map((project, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="text-6xl mb-4">{project.image}</div>
                  <CardTitle className="text-lg">{project.name}</CardTitle>
                  <CardDescription>{project.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-1">
                    {project.tech.map((tech) => (
                      <Badge key={tech} variant="outline" className="text-xs">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <a href={project.link} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Посмотреть проект
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Reviews Tab */}
        <TabsContent value="reviews" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Отзывы ({developerData.reviews.length})</CardTitle>
              <CardDescription>
                Средняя оценка: {developerData.rating} из 5.0
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {developerData.reviews.map((review, index) => (
                <div key={index} className="pb-6 border-b border-border last:border-b-0">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold">{review.author}</h4>
                      <p className="text-sm text-muted-foreground">{review.project}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold text-sm">{review.rating}</span>
                    </div>
                  </div>
                  <p className="text-foreground mb-2">{review.text}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(review.date).toLocaleDateString('ru-RU')}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
