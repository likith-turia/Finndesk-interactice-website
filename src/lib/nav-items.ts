import {
  LayoutDashboard,
  FileCheck2,
  CalendarDays,
  ListTodo,
  Building2,
  Bell,
  FileSignature,
  PieChart,
  KeyRound,
  ScrollText,
  type LucideIcon,
} from "lucide-react";

export type NavGroup = {
  label: string;
  items: { label: string; href: string }[];
};

export type RailItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  comingSoon?: boolean;
  groups?: NavGroup[];
};

export const railItems: RailItem[] = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Compliance", href: "/compliance", icon: FileCheck2 },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Tasks", href: "/tasks", icon: ListTodo },
  { label: "GSTIN", href: "/gstin", icon: Building2 },
  {
    label: "Captable",
    href: "/cap-table",
    icon: PieChart,
    groups: [
      {
        label: "Equity Management",
        items: [
          { label: "Shareholders", href: "/cap-table/shareholders" },
          { label: "Share Classes", href: "/cap-table/share-classes" },
          { label: "Issuances", href: "/cap-table/issuances" },
          { label: "Transfers", href: "/cap-table/transfers" },
        ],
      },
      {
        label: "ESOP Management",
        items: [
          { label: "ESOP Plan", href: "/cap-table/esop-plan" },
          { label: "Employees", href: "/cap-table/employees" },
          { label: "Grants", href: "/cap-table/grants" },
          { label: "Vesting", href: "/cap-table/vesting" },
          { label: "Exercise", href: "/cap-table/exercise" },
          { label: "ESOP Ledger", href: "/cap-table/esop-ledger" },
        ],
      },
    ],
  },
  { label: "Notices", href: "/notices", icon: Bell, comingSoon: true },
  { label: "DSC", href: "/dsc", icon: FileSignature, comingSoon: true },
  { label: "Passwords", href: "/vault", icon: KeyRound, comingSoon: true },
  { label: "Licenses", href: "/licenses", icon: ScrollText, comingSoon: true },
];
