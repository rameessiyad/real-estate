interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  as?: "h1" | "h2";
}

export function SectionHeading({ eyebrow, title, description, action, as: Tag = "h2" }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-accent">{eyebrow}</p>
        )}
        <Tag className="font-heading text-3xl font-semibold tracking-tight text-text sm:text-4xl">{title}</Tag>
        {description && <p className="mt-3 leading-7 text-text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
