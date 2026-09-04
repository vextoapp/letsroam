import { createFileRoute, Outlet } from "@tanstack/react-router";
import { CrewProvider } from "@/lib/crew-context";
import { CrewGate } from "@/components/CrewGate";
import { AppShell } from "@/components/AppShell";
import { requireUnlocked } from "@/lib/gate.functions";

export const Route = createFileRoute("/_gated")({
  beforeLoad: () => requireUnlocked(),
  component: GatedLayout,
});

function GatedLayout() {
  return (
    <CrewProvider>
      <CrewGate>
        <AppShell>
          {/* Required: nested routes render here. */}
          <Outlet />
        </AppShell>
      </CrewGate>
    </CrewProvider>
  );
}
