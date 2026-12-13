"use client";

import { useEffect, useState } from "react";
import { getMaintenance } from "@/lib/settings";

export default function MaintenanceGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"checking" | "ok" | "down">("checking");
  const [message, setMessage] = useState("We're temporarily offline. We'll be back the moment you are.");

  useEffect(() => {
    getMaintenance()
      .then((m) => {
        if (m.enabled) {
          setMessage(m.message || message);
          setState("down");
        } else {
          setState("ok");
        }
      })
      .catch(() => setState("ok"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === "checking") return null;

  if (state === "down") {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center px-6" style={{ background: "var(--canvas)" }}>
        <div className="text-center max-w-sm">
          <div className="text-lg font-semibold mb-2" style={{ color: "var(--lilac)" }}>
            Accent Homes
          </div>
          <p className="text-[14px] text-[var(--ash)]">{message}</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
