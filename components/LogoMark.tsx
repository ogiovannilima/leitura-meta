export function LogoMark({ className = "h-10 w-10 sm:h-12 sm:w-12" }: { className?: string }) {
  return (
    <span
      className={`inline-block shrink-0 bg-primary ${className}`}
      style={{
        WebkitMaskImage: "url(/logo-meta.svg)",
        maskImage: "url(/logo-meta.svg)",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
      role="img"
      aria-label="Meta"
    />
  );
}
