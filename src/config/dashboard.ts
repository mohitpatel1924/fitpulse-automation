import {
  LayoutDashboard,
  Building2,
  Users,
  FileText,
  Megaphone,
  Workflow,
  CalendarClock,
  MessageSquare,
  ChartNoAxesCombined,
  Plug,
  ShieldCheck,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  description: string;
};

export type NavigationGroup = {
  title: string;
  items: NavigationItem[];
};

export const dashboardNavigation: NavigationGroup[] = [
  {
    title: "Workspace",
    items: [
      {
        title: "Overview",
        href: "/dashboard",
        icon: LayoutDashboard,
        description: "View platform activity and statistics",
      },
      {
        title: "Branches",
        href: "/dashboard/branches",
        icon: Building2,
        description: "Manage fitness centre locations",
      },
      {
        title: "Members",
        href: "/dashboard/members",
        icon: Users,
        description: "Manage customer information",
      },
    ],
  },
  {
    title: "Communication",
    items: [
      {
        title: "Templates",
        href: "/dashboard/templates",
        icon: FileText,
        description: "Manage reusable message templates",
      },
      {
        title: "Campaigns",
        href: "/dashboard/campaigns",
        icon: Megaphone,
        description: "Create communication campaigns",
      },
      {
        title: "Automations",
        href: "/dashboard/automations",
        icon: Workflow,
        description: "Configure automated workflows",
      },
      {
        title: "Scheduled",
        href: "/dashboard/scheduled",
        icon: CalendarClock,
        description: "Manage upcoming messages",
      },
      {
        title: "Messages",
        href: "/dashboard/messages",
        icon: MessageSquare,
        description: "Track communication history",
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        title: "Analytics",
        href: "/dashboard/analytics",
        icon: ChartNoAxesCombined,
        description: "Monitor communication performance",
      },
      {
        title: "Integrations",
        href: "/dashboard/integrations",
        icon: Plug,
        description: "Manage connected service providers",
      },
      {
        title: "Consent",
        href: "/dashboard/consent",
        icon: ShieldCheck,
        description: "Manage customer communication preferences",
      },
      {
        title: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
        description: "Configure platform preferences",
      },
    ],
  },
];

export const dashboardLinks = dashboardNavigation.flatMap(
  (group) => group.items
);

export const dashboardConfig = {
  name: "FitPulse Workspace",
  environment: "Sandbox",
  sidebar: {
    expandedWidth: 272,
    collapsedWidth: 80,
    storageKey: "fitpulse-sidebar-collapsed",
  },
} as const;