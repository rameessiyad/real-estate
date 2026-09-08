import { CreateListingWizard } from "@/components/listings/CreateListingWizard";

export default function CreateListingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-bg px-4 py-8 sm:px-6 lg:px-12 lg:py-14">
      <div className="relative mx-auto max-w-5xl">
        {/* Background decoration */}
        <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-20 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />

        <CreateListingWizard />
      </div>
    </main>
  );
}
