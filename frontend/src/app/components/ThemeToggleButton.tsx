import * as React from "react";
import { Moon, Sun } from "lucide-react";

import {
  ThemeToggler,
  type Direction,
  type Resolved,
  type ThemeSelection,
} from "@/components/animate-ui/primitives/effects/theme-toggler";

import { useTheme } from "../contexts/ThemeContext";
import { Button } from "./ui/button";
import { cn } from "./ui/utils";

type ThemeToggleButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  "children"
> & {
  direction?: Direction;
  moonClassName?: string;
  sunClassName?: string;
};

export function ThemeToggleButton({
  direction = "ltr",
  moonClassName,
  sunClassName,
  onClick,
  ...buttonProps
}: ThemeToggleButtonProps) {
  const { theme, setTheme } = useTheme();

  return (
    <ThemeToggler
      theme={theme as ThemeSelection}
      resolvedTheme={theme as Resolved}
      setTheme={(nextTheme) => {
        if (nextTheme === "system") {
          const prefersDark = window.matchMedia(
            "(prefers-color-scheme: dark)",
          ).matches;
          setTheme(prefersDark ? "dark" : "light");
          return;
        }
        setTheme(nextTheme);
      }}
      direction={direction}
    >
      {({ resolved, toggleTheme }) => {
        const nextTheme: ThemeSelection = resolved === "dark" ? "light" : "dark";

        return (
          <Button
            type="button"
            onClick={(e) => {
              onClick?.(e);
              toggleTheme(nextTheme);
            }}
            aria-label="Переключить тему"
            {...buttonProps}
          >
            {resolved === "dark" ? (
              <Sun
                className={cn(
                  "w-4 h-4 text-muted-foreground",
                  sunClassName,
                )}
              />
            ) : (
              <Moon className={cn("w-4 h-4", moonClassName)} />
            )}
          </Button>
        );
      }}
    </ThemeToggler>
  );
}
