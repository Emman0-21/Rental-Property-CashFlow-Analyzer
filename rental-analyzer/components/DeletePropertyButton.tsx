"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeletePropertyButton({ id }: { id: number }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm("Delete this property? This can't be undone.")) return;

    setDeleting(true);
    const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
    setDeleting(false);

    if (!res.ok) {
      alert("Couldn't delete this property. Please try again.");
      return;
    }
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="text-red-600 underline disabled:opacity-50"
    >
      {deleting ? "Deleting…" : "Delete"}
    </button>
  );
}
