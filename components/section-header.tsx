import { cn } from "@/lib/utils";

type SectionHeaderProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
};

export function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow && (
        <p className="flex items-center gap-2.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-muted">
          <span aria-hidden="true" className="h-px w-5 bg-muted/40" />
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-[0.98rem] leading-relaxed text-muted">
          {description}
        </p>
      )}
    </div>
  );
}
