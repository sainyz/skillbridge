import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ fallback = "/" }: { fallback?: string }) {
  const handle = () => {
    if (typeof window !== "undefined" && window.history && window.history.length > 1) {
      window.history.back();
    } else if (typeof window !== "undefined") {
      window.location.href = fallback;
    }
  };

  return (
    <Button variant="ghost" onClick={handle} className="inline-flex items-center">
      <ArrowLeft className="mr-2 h-4 w-4" />
      Kembali
    </Button>
  );
}
