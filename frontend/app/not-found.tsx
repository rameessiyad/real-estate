import { MapPinOff } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <main className="container-page flex min-h-dvh items-center justify-center py-12">
      <EmptyState
        heading="h1"
        className="w-full max-w-lg"
        icon={MapPinOff}
        title="Page not found"
        description="This address doesn't exist, or the page has moved."
        action={<ButtonLink href="/">Back to home</ButtonLink>}
      />
    </main>
  );
}
