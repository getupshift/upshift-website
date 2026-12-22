import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  BarChart3,
  BellRing,
  BookOpen,
  CalendarCheck,
  CheckSquare,
  ClipboardList,
  Clock,
  DatabaseZap,
  Filter,
  GitBranch,
  Inbox,
  ListChecks,
  Lock,
  MailCheck,
  MessageSquareText,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";

const ICON_MAP = {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  BarChart3,
  BellRing,
  BookOpen,
  CalendarCheck,
  CheckSquare,
  ClipboardList,
  Clock,
  DatabaseZap,
  Filter,
  GitBranch,
  Inbox,
  ListChecks,
  Lock,
  MailCheck,
  MessageSquareText,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
} as const;

export function ProductFeatureIcon({
  name,
  className,
}: {
  name?: string;
  className?: string;
}) {
  const Icon =
    name && name in ICON_MAP
      ? ICON_MAP[name as keyof typeof ICON_MAP]
      : Sparkles;
  return <Icon size={18} strokeWidth={1.75} className={className} />;
}
