export function LogoMark({ className = "h-16 w-16" }: { className?: string }) {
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
