"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { MorphingButton } from "@/components/ui/morphing-button";

export function LogoutButton() {
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (loading) return;

    setLoading(true);

    try {
      await signOut({
        redirect: true,
        redirectTo: "/login",
      });
    } catch {
      toast.error("Unable to sign out. Please try again.");
      setLoading(false);
    }
  }

  return (
    <MorphingButton
      type="button"
      variant="destructive"
      state={loading ? "loading" : "idle"}
      loadingText="Signing out..."
      icon={<LogOut className="size-4" />}
      onClick={handleLogout}
      disabled={loading}
      className="w-full"
    >
      Sign Out
    </MorphingButton>
  );
}