import type { Metadata } from "next";
import { NO_INDEX } from "@/lib/site";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { CreateListingWizard } from "@/components/listings/CreateListingWizard";

export const metadata: Metadata = { title: "List your property", robots: NO_INDEX };

export default function CreateListingPage() {
  return (
    <div className="container-page max-w-4xl py-10">
      <RequireAuth>
        <CreateListingWizard />
      </RequireAuth>
    </div>
  );
}
