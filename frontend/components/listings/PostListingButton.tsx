import { Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export function PostListingButton() {
  return (
    <ButtonLink href="/listings/create" size="sm">
      <Plus className="h-4 w-4" />
      List property
    </ButtonLink>
  );
}
