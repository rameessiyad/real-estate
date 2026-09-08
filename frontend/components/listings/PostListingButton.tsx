"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface PostListingButtonProps {
  className?: string;
  onNavigate?: () => void;
}

export function PostListingButton({
  className,
  onNavigate,
}: PostListingButtonProps) {
  return (
    <Link href="/listings/create" className={className} onClick={onNavigate}>
      <Button variant="gradient" size="sm" className="gap-2">
        <Plus className="h-4 w-4" />
        Post Property
      </Button>
    </Link>
  );
}
