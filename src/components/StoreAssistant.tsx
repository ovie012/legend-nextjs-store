"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

// The chat's code loads on the first click, so shoppers who never open it
// download only this button.
const StoreAssistantChat = dynamic(() => import("./StoreAssistantChat"), {
  ssr: false,
  loading: () => <span role="status" className={`${button} opacity-70`}>Opening…</span>,
});

const button = "fixed bottom-5 right-5 z-40 rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-lg";

export function StoreAssistant() {
  const [opened, setOpened] = useState(false);
  if (opened) return <StoreAssistantChat />;
  return (
    <button type="button" onClick={() => setOpened(true)} className={`${button} transition hover:bg-stone-700`}>
      Ask the store assistant
    </button>
  );
}
