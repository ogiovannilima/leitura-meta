"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CapituloRef, PlanoLeitura } from "@/data/types";
import { useProgress } from "@/hooks/useProgress";
import { countCompletedChapters, getCompletionPercent } from "@/lib/plan-utils";
import { smoothScrollToElement } from "@/lib/smooth-scroll";
import { ChapterReader } from "@/components/ChapterReader";
import { ReadingHeader } from "@/components/ReadingHeader";
import { WeekSection } from "@/components/WeekSection";

type ReadingAppProps = {
  plano: PlanoLeitura;
  userId?: string;
  userName?: string;
};

export function ReadingApp({ plano, userId, userName }: ReadingAppProps) {
  const { progress, updateProgress, hydrated } = useProgress(plano.id, userId);
  const [activeChapter, setActiveChapter] = useState<CapituloRef | null>(null);
  const readerRef = useRef<HTMLElement>(null);
  const cancelScrollRef = useRef<(() => void) | null>(null);

  const handleSelectChapter = useCallback((capitulo: CapituloRef) => {
    setActiveChapter(capitulo);
  }, []);

  useEffect(() => {
    if (!activeChapter || !readerRef.current) return;

    cancelScrollRef.current?.();

    const frameId = requestAnimationFrame(() => {
      if (!readerRef.current) return;
      cancelScrollRef.current = smoothScrollToElement(readerRef.current, {
        offset: 24,
        duration: 900,
      }) ?? null;
    });

    return () => {
      cancelAnimationFrame(frameId);
      cancelScrollRef.current?.();
    };
  }, [activeChapter]);

  const percent = hydrated ? getCompletionPercent(plano, progress) : 0;
  const { completed, total } = countCompletedChapters(plano, progress);
  const completedChapters = hydrated ? completed : 0;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-8 sm:space-y-10 sm:px-5 sm:py-10 md:px-8 md:py-14">
      <ReadingHeader
        plano={plano}
        percent={percent}
        completedChapters={completedChapters}
        totalChapters={total}
        userName={userName}
      />

      <section className="space-y-4" aria-label="Semanas de leitura">
        {plano.semanas.map((semana, index) => (
          <WeekSection
            key={semana.numero}
            semana={semana}
            progress={progress}
            activeChapter={activeChapter}
            onSelectChapter={handleSelectChapter}
            defaultOpen={index === 0}
          />
        ))}
      </section>

      {activeChapter && (
        <section
          ref={readerRef}
          aria-label="Leitura do capítulo"
          className="scroll-mt-6"
        >
          <ChapterReader
            planoId={plano.id}
            userId={userId!}
            capitulo={activeChapter}
            progress={progress}
            onProgressChange={updateProgress}
          />
        </section>
      )}
    </div>
  );
}
