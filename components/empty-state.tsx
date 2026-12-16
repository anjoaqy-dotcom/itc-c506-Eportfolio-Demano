type EmptyStateProps = {
  message?: string;
};

export function EmptyState({ message = "No activities added yet." }: EmptyStateProps) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-2xl border border-dashed border-muted/40 bg-surface/60 px-6 py-12 text-center">
      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-muted/40" />
      <p className="text-sm text-muted">{message}</p>
    </div>
  );
}
