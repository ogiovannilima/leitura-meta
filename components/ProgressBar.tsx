"use client";

import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";

type ProgressBarProps = {
  percent: number;
  completedChapters: number;
  totalChapters: number;
};

export function ProgressBar({ percent, completedChapters, totalChapters }: ProgressBarProps) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 sm:gap-4">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Progresso
        </span>
        <motion.span
          key={percent}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-mono text-sm font-medium text-primary"
        >
          {percent}%
        </motion.span>
      </div>
      <Progress value={percent} className="h-2.5" />
      <p className="text-xs text-muted-foreground">
        {completedChapters} de {totalChapters} capítulos concluídos
      </p>
    </div>
  );
}
