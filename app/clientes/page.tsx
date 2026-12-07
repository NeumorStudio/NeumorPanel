import { readDB } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { CLIENT_STATES } from "@/lib/types";
import ClientCard from "@/components/ClientCard";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  await requireUser();
  const { projects } = await readDB();
  const all = projects.filter((p) => p.kind !== "lab");
  const missing = all.filter((p) => !p.client);

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Clientes</h1>
        <p className="mt-2 text-muted">A quién llamar, cómo está cada uno y qué toca ahora.</p>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {CLIENT_STATES.flatMap((s) => all.filter((p) => p.client?.state === s.id)).map((p) => (
          <ClientCard key={p.id} project={p} />
        ))}
      </div>

      {missing.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-sm text-muted">Sin ficha de cliente</h2>
          <div className="flex flex-col gap-2.5">
            {missing.map((p) => (
              <ClientCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
