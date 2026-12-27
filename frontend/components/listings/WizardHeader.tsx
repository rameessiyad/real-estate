import { Stepper } from "@/components/ui/Stepper";

export function WizardHeader({
  step,
  title,
  description,
}: {
  step: 1 | 2 | 3;
  title: string;
  description: string;
}) {
  return (
    <header className="mb-8">
      <Stepper current={step} />
      <h1 className="mt-8 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 leading-7 text-text-muted">{description}</p>
    </header>
  );
}
