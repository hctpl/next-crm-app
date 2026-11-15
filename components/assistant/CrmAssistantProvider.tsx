"use client";

import dynamic from "next/dynamic";
import { AssistantProvider } from "@/components/assistant/assistant-context";

const CrmAssistantPanel = dynamic(
  () => import("@/components/assistant/CrmAssistantSheet").then((m) => m.CrmAssistantPanel),
  { ssr: false },
);

/** Mount once in app layout — panel stays open across client navigations. */
export function CrmAssistantProvider({ children }: { children: React.ReactNode }) {
  return (
    <AssistantProvider>
      {children}
      <CrmAssistantPanel />
    </AssistantProvider>
  );
}
