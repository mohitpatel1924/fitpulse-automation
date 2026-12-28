"use client";

import type { ReactNode } from "react";
import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { SessionGuard } from "@/components/auth/session-guard";

type AuthSessionProviderProps = {
  children: ReactNode;
  session: Session;
};

export function AuthSessionProvider({
  children,
  session,
}: AuthSessionProviderProps) {
  return (
    <SessionProvider
      session={session}
      refetchOnWindowFocus
      refetchInterval={60}
      refetchWhenOffline={false}
    >
      <SessionGuard />
      {children}
    </SessionProvider>
  );
}