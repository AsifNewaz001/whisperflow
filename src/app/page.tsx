"use client";

import { useFlow } from "../context/WhisperFlowContext";
import { AppShell } from "../components/AppShell";
import { LoginScreen } from "../components/LoginScreen";

export default function Page() {
  const f = useFlow();
  if (!f.ready) return <div className="min-h-screen" />;
  return f.authed ? <AppShell /> : <LoginScreen />;
}
