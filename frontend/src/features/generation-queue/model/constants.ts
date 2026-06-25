import { GenType } from "@/entities/generation";
import type { Task } from "./queueEngine";

export const TYPE_DURATION_MS: Record<GenType, number> = {
  text:  3_000,
  image: 5_000,
  video: 12_000,
  audio: 8_000,
};

export const STATUS_CONFIG: Record<Task["status"], {
  label: string;
  color: string;
  bg: string;
  showProgress: boolean;
}> = {
  running:  { label: "Идёт",      color: "#FF7A3D", bg: "bg-[#3A1A0A]",                      showProgress: true  },
  queued:   { label: "В очереди", color: "hsl(var(--muted-foreground))", bg: "bg-white/5",   showProgress: false },
  done:     { label: "Готово",    color: "#34D999", bg: "bg-[#10B981]/[0.13]",               showProgress: false },
  failed:   { label: "Ошибка",    color: "#ef4444", bg: "bg-[#FF5A5A]/[0.13]",               showProgress: false },
  canceled: { label: "Отменено",  color: "#5A504A", bg: "bg-[#1A1514]",                      showProgress: false },
};

export const typeIcons: Record<GenType, React.ReactNode> = {
  text: "💬",
  image: "◐",
  video: "▷",
  audio: "♫",
};