"use client";

import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  ArrowsLeftRight,
  Backspace,
  Barbell,
  BookOpen,
  BookOpenText,
  Buildings,
  Calculator,
  CaretDown,
  ChartBar,
  ChartLineUp,
  ChatText,
  Check,
  CheckCircle,
  CheckSquare,
  Code,
  Copy,
  DotsThree,
  DownloadSimple,
  Feather,
  FileText,
  Flag,
  Gauge,
  Globe,
  GraduationCap,
  Hand,
  House,
  Info,
  Keyboard,
  Link as LinkIcon,
  Lock,
  Medal,
  Moon,
  NotePencil,
  PlayCircle,
  PushPin,
  ShareNetwork,
  SignOut,
  Sun,
  Target,
  TextT,
  Timer,
  Trash,
  TrendUp,
  Trophy,
  Warning,
  WarningCircle,
  Wrench,
  X,
  XCircle
} from "@phosphor-icons/react";

const ICON_MAP = {
  analytics: ChartBar,
  arrow_back: ArrowLeft,
  arrow_forward: ArrowRight,
  backspace: Backspace,
  bar_chart: ChartBar,
  bolt: Gauge,
  build: Wrench,
  business: Buildings,
  calculate: Calculator,
  cancel: XCircle,
  chat: ChatText,
  check: Check,
  check_circle: CheckCircle,
  class: BookOpen,
  close: X,
  code: Code,
  construction: Wrench,
  content_copy: Copy,
  dark_mode: Moon,
  delete: Trash,
  description: FileText,
  done: Check,
  edit_note: NotePencil,
  electric_bolt: Gauge,
  emoji_events: Trophy,
  error: WarningCircle,
  error_outline: WarningCircle,
  expand_more: CaretDown,
  fact_check: CheckSquare,
  file_download: DownloadSimple,
  fitness_center: Barbell,
  flag: Flag,
  flutter_dash: Feather,
  home: House,
  info: Info,
  insights: ChartLineUp,
  keyboard: Keyboard,
  light_mode: Sun,
  link: LinkIcon,
  lock: Lock,
  logout: SignOut,
  menu_book: BookOpenText,
  military_tech: Medal,
  more_horiz: DotsThree,
  pan_tool: Hand,
  pin: PushPin,
  play_arrow: PlayCircle,
  play_circle: PlayCircle,
  play_circle_outline: PlayCircle,
  public: Globe,
  refresh: ArrowCounterClockwise,
  restart_alt: ArrowCounterClockwise,
  sync: ArrowCounterClockwise,
  school: GraduationCap,
  share: ShareNetwork,
  speed: Gauge,
  swap_horiz: ArrowsLeftRight,
  target: Target,
  task_alt: CheckCircle,
  text_fields: TextT,
  timer: Timer,
  track_changes: Target,
  trending_up: TrendUp,
  warning: Warning
};

/**
 * Uniform Phosphor icon wrapper (regular weight) replacing Material Icons.
 */
export default function AppIcon({
  name,
  size = 18,
  className = "",
  style = undefined,
  label = undefined
}) {
  const Icon = ICON_MAP[name];
  if (!Icon) return null;

  return (
    <Icon
      size={size}
      weight="regular"
      className={className}
      style={{ display: "inline-block", flexShrink: 0, ...style }}
      aria-hidden={label ? undefined : true}
      aria-label={label}
    />
  );
}
