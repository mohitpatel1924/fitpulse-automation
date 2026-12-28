"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Globe } from "lucide-react";
import { dashboardNavigation } from "@/config/dashboard";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CommandPalette({
  open,
  onOpenChange,
}: CommandPaletteProps) {
  const router = useRouter();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.key.toLowerCase() === "k" &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault();
        onOpenChange(!open);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  function navigate(href: string) {
    onOpenChange(false);
    router.push(href);
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <CommandInput placeholder="Search FitPulse workspace..." />

      <CommandList>
        <CommandEmpty>
          No matching results found.
        </CommandEmpty>

        {dashboardNavigation.map((group) => (
          <CommandGroup
            key={group.title}
            heading={group.title}
          >
            {group.items.map((item) => (
              <CommandItem
                key={item.href}
                value={`${item.title} ${item.description}`}
                onSelect={() => navigate(item.href)}
                className="flex cursor-pointer items-center gap-3 py-3"
              >
                <item.icon className="size-4 shrink-0 text-primary" />

                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {item.title}
                  </p>

                  <p className="truncate text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>

                <ArrowUpRight className="size-3.5 text-muted-foreground" />
              </CommandItem>
            ))}
          </CommandGroup>
        ))}

        <CommandSeparator />

        <CommandGroup heading="Quick Actions">
          <CommandItem
            value="Visit public website"
            onSelect={() => navigate("/")}
          >
            <Globe className="size-4 text-primary" />
            Visit Public Website
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}