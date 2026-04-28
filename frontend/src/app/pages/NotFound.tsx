import { Link } from "react-router";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Home, ArrowLeft } from "lucide-react";

export function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-muted-foreground opacity-20">404</h1>
        <h2 className="text-3xl font-bold mt-4">Страница не найдена</h2>
        <p className="text-muted-foreground mt-2 mb-8">
          К сожалению, запрашиваемая страница не существует
        </p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" asChild>
            <Link to="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Назад
            </Link>
          </Button>
          <Button asChild>
            <Link to="/">
              <Home className="w-4 h-4 mr-2" />
              На главную
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
