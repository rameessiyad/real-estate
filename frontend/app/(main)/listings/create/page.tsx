import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { CreateListingWizard } from "@/components/listings/CreateListingWizard";

export const metadata: Metadata = { title: "List your property" };

export default function CreateListingPage() {
  return (
    <div className="container-page max-w-4xl py-10">
      <RequireAuth>
        <CreateListingWizard />
      </RequireAuth>
    </div>
  );
}
