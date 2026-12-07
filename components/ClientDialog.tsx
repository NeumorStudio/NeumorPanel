"use client";

import { useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import { updateClient } from "@/app/actions";
import { CLIENT_STATES, type ClientContact, type ClientInfo, type Project } from "@/lib/types";

const INPUT =
  "w-full min-w-0 rounded-xl border border-line bg-field px-3.5 py-2.5 text-base sm:text-[15px] outline-none focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10";

export default function ClientDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const [form, setForm] = useState<ClientInfo>(() => {
    const client = project.client ?? { state: "ok" as const, contacts: [] };
    return { ...client, contacts: client.contacts.length ? client.contacts : [{ name: "" }] };
  });
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const set = (patch: Partial<ClientInfo>) => setForm((f) => ({ ...f, ...patch }));
  const setContact = (i: number, patch: Partial<ClientContact>) =>
    set({ contacts: form.contacts.map((c, j) => (j === i ? { ...c, ...patch } : c)) });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      try {
        const result = await updateClient(project.id, form);
        if (result.error) setError(result.error);
        else onClose();
      } catch {
        setError("No se ha podido guardar. Vuelve a intentarlo.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/30 backdrop-blur-sm p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={submit}
        noValidate
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-3xl bg-surface p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="min-w-0 text-xl font-semibold break-words">{project.name}</h2>
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 shrink-0 place-items-center rounded-full text-muted hover:bg-soft"
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-2" role="group" aria-label="Estado">
          {CLIENT_STATES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={form.state === s.id}
              onClick={() => set({ state: s.id })}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-2 py-2.5 text-sm ${
                form.state === s.id ? "font-medium" : "border-line text-muted hover:bg-hov"
              }`}
              style={form.state === s.id ? { borderColor: s.color, background: `${s.color}26` } : undefined}
            >
              <span className="size-2 shrink-0 rounded-full" style={{ background: s.color }} />
              {s.label}
            </button>
          ))}
        </div>

        <label className="text-sm text-muted">
          Cómo está
          <textarea
            className={`${INPUT} mt-1 text-foreground`}
            rows={2}
            maxLength={400}
            value={form.status ?? ""}
            onChange={(e) => set({ status: e.target.value })}
          />
        </label>
        <label className="text-sm text-muted">
          Ahora toca
          <textarea
            className={`${INPUT} mt-1 text-foreground`}
            rows={2}
            maxLength={400}
            value={form.next ?? ""}
            onChange={(e) => set({ next: e.target.value })}
          />
        </label>

        {form.contacts.map((c, i) => (
          <fieldset key={i} className="rounded-2xl bg-col p-3.5">
            <div className="mb-2 flex items-center justify-between text-sm text-muted">
              <span>{form.contacts.length > 1 ? `Contacto ${i + 1}` : "Contacto"}</span>
              {form.contacts.length > 1 && (
                <button
                  type="button"
                  onClick={() => set({ contacts: form.contacts.filter((_, j) => j !== i) })}
                  className="grid size-7 place-items-center rounded-full hover:bg-soft3"
                  aria-label={`Quitar el contacto ${i + 1}`}
                >
                  <X size={15} />
                </button>
              )}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input className={INPUT} placeholder="Nombre" aria-label="Nombre" maxLength={80} value={c.name} onChange={(e) => setContact(i, { name: e.target.value })} />
              <input className={INPUT} placeholder="Qué es (dueño…)" aria-label="Qué es" maxLength={80} value={c.role ?? ""} onChange={(e) => setContact(i, { role: e.target.value })} />
              <input className={INPUT} type="tel" placeholder="Teléfono" aria-label="Teléfono" maxLength={30} value={c.phone ?? ""} onChange={(e) => setContact(i, { phone: e.target.value })} />
              <input className={INPUT} type="email" placeholder="Correo" aria-label="Correo" maxLength={120} value={c.email ?? ""} onChange={(e) => setContact(i, { email: e.target.value })} />
            </div>
          </fieldset>
        ))}
        {form.contacts.length < 6 && (
          <button
            type="button"
            onClick={() => set({ contacts: [...form.contacts, { name: "" }] })}
            className="flex items-center gap-2 self-start text-sm text-primary"
          >
            <Plus size={16} /> Otro contacto
          </button>
        )}

        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-sm text-muted">
            Qué paga
            <input className={`${INPUT} mt-1 text-foreground`} placeholder="40 €/mes" maxLength={120} value={form.fee ?? ""} onChange={(e) => set({ fee: e.target.value })} />
          </label>
          <label className="text-sm text-muted">
            Web
            <input className={`${INPUT} mt-1 text-foreground`} inputMode="url" placeholder="ejemplo.es" maxLength={300} value={form.web ?? ""} onChange={(e) => set({ web: e.target.value })} />
          </label>
        </div>

        {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
        <button disabled={pending} className="rounded-xl bg-primary py-3 font-medium text-white disabled:opacity-50">
          {pending ? "Guardando…" : "Guardar"}
        </button>
      </form>
    </div>
  );
}
