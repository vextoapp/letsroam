import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { CrewProvider } from "@/lib/crew-context";
import { CrewGate } from "@/components/CrewGate";
import { AppShell } from "@/components/AppShell";
import { getGateStatus } from "@/lib/gate.functions";

export const Route = createFileRoute("/_gated")({
  beforeLoad: async () => {
    const { unlocked } = await getGateStatus();
    if (!unlocked) throw redirect({ to: "/unlock" });
  },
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
