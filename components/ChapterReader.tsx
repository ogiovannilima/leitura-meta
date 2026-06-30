"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import type { BibleChapter, CapituloRef, ProgressMap } from "@/data/types";
import { getChapter } from "@/lib/bible-api";
import { toggleChapter, toggleVerse, verseKey } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";

type ChapterReaderProps = {
  planoId: string;
  userId: string;
  capitulo: CapituloRef;
  progress: ProgressMap;
  onProgressChange: (progress: ProgressMap) => void;
};

function ChapterReaderContent({
  planoId,
  userId,
  capitulo,
  progress,
  onProgressChange,
}: ChapterReaderProps) {
  const [data, setData] = useState<BibleChapter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getChapter(capitulo.abbrev, capitulo.capitulo)
      .then((chapter) => {
        if (!cancelled) {
          setData(chapter);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setData(null);
          setError(err instanceof Error ? err.message : "Erro ao carregar capítulo.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [capitulo.abbrev, capitulo.capitulo, retryKey]);

  const verseCount = data?.chapter.verses ?? data?.verses.length ?? 0;
  const allChecked =
    verseCount > 0 &&
    Array.from({ length: verseCount }, (_, i) =>
      Boolean(progress[verseKey(capitulo.abbrev, capitulo.capitulo, i + 1)]),
    ).every(Boolean);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="rounded-xl border border-border bg-elevated p-4 shadow-[var(--shadow-elevated)] sm:p-5 md:p-6"
    >
      <div className="mb-6 flex min-w-0 items-start justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            NVI
          </p>
          <h2 className="break-words font-serif text-xl font-semibold tracking-tight sm:text-2xl">
            {capitulo.nome} {capitulo.capitulo}
          </h2>
        </div>
        {!loading && !error && data && (
          <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <Checkbox
              checked={allChecked}
              onCheckedChange={() => {
                const next = toggleChapter(
                  planoId,
                  capitulo.abbrev,
                  capitulo.capitulo,
                  verseCount,
                  userId,
                );
                onProgressChange(next);
              }}
              aria-label={`Marcar capítulo ${capitulo.capitulo} de ${capitulo.nome} como lido`}
            />
            <span className="hidden sm:inline">Marcar capítulo</span>
          </label>
        )}
      </div>

      {loading && (
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="h-4 w-4 shrink-0 rounded" />
              <Skeleton className="h-4 flex-1" />
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-border bg-card py-8 text-center">
          <AlertCircle className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setLoading(true);
              setRetryKey((k) => k + 1);
            }}
          >
            <RefreshCw className="h-4 w-4" />
            Tentar novamente
          </Button>
        </div>
      )}

      {!loading && !error && data && (
        <div className="space-y-4">
          {data.verses.map((verse) => {
            const key = verseKey(capitulo.abbrev, capitulo.capitulo, verse.number);
            const checked = Boolean(progress[key]);

            return (
              <label
                key={verse.number}
                className="group flex min-w-0 cursor-pointer gap-3 rounded-lg p-2 transition-colors duration-150 hover:bg-secondary/60"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => {
                    const next = toggleVerse(
                      planoId,
                      capitulo.abbrev,
                      capitulo.capitulo,
                      verse.number,
                      userId,
                    );
                    onProgressChange(next);
                  }}
                  aria-label={`Versículo ${verse.number}`}
                  className="mt-1 shrink-0"
                />
                <p className="min-w-0 break-words font-serif text-base leading-relaxed text-foreground sm:text-lg">
                  <sup className="mr-1.5 font-mono text-xs font-medium text-primary">
                    {verse.number}
                  </sup>
                  {verse.text}
                </p>
              </label>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

export function ChapterReader({
  planoId,
  userId,
  capitulo,
  progress,
  onProgressChange,
}: {
  planoId: string;
  userId: string;
  capitulo: CapituloRef | null;
  progress: ProgressMap;
  onProgressChange: (progress: ProgressMap) => void;
}) {
  if (!capitulo) return null;

  return (
    <AnimatePresence mode="wait">
      <ChapterReaderContent
        key={`${capitulo.abbrev}-${capitulo.capitulo}`}
        planoId={planoId}
        userId={userId}
        capitulo={capitulo}
        progress={progress}
        onProgressChange={onProgressChange}
      />
    </AnimatePresence>
  );
}
