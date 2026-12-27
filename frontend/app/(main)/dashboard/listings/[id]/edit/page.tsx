import { EditListing } from "@/components/listings/EditListing";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditListing key={id} id={id} />;
}
