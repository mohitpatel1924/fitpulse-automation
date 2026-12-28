"use client";

import {
  useCallback,
  useSyncExternalStore,
} from "react";
import { dashboardConfig } from "@/config/dashboard";

const storageKey = dashboardConfig.sidebar.storageKey;
const changeEvent = "fitpulse-sidebar-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(changeEvent, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(changeEvent, callback);
  };
}

function getSnapshot() {
  try {
    return localStorage.getItem(storageKey) === "true";
  } catch {
    return false;
  }
}

function getServerSnapshot() {
  return false;
}

export function useSidebar() {
  const collapsed = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const setCollapsed = useCallback((value: boolean) => {
    try {
      localStorage.setItem(storageKey, String(value));
      window.dispatchEvent(new Event(changeEvent));
    } catch {
      return;
    }
  }, []);

  const toggleSidebar = useCallback(() => {
    setCollapsed(!collapsed);
  }, [collapsed, setCollapsed]);

  return {
    collapsed,
    setCollapsed,
    toggleSidebar,
  };
}