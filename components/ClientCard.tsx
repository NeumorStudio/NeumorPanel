"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Euro, Globe, Mail, MessageCircle, Pencil, Phone, Plus } from "lucide-react";
import Cover from "./Cover";
import ClientDialog from "./ClientDialog";
import { isOverdue, nextDueOf, todayISO } from "@/lib/payments";
import { projectPath } from "@/lib/paths";
import { telHref, whatsappHref } from "@/lib/phone";
import { CLIENT_STATES, type ClientContact, type ClientState, type Project } from "@/lib/types";

const dayFormat = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", timeZone: "UTC" });

/**
 * Ficha del cliente. Suelta (pantalla Clientes) es una tarjeta con el nombre del
 * proyecto; con `wide` va dentro del proyecto, a lo ancho y sin repetir el nombre.
 */
export default function ClientCard({ project, wide = false }: { project: Project; wide?: boolean }) {
  const [editing, setEditing] = useState(false);
  const [today] = useState(todayISO);
  const { client } = project;
  const dialog = editing && <ClientDialog project={project} onClose={() => setEditing(false)} />;

  if (!client) {
    return (
      <div className={wide ? "mt-6" : "flex items-center justify-between gap-4 rounded-2xl bg-col px-4 py-3"}>
        {!wide && (
          <Link href={projectPath(project)} className="min-w-0 truncate font-medium hover:underline">
            {project.name}
          </Link>
        )}
        <button
          onClick={() => setEditing(true)}
          className="flex shrink-0 items-center gap-2 rounded-xl border border-dashed border-edge px-3.5 py-2 text-sm text-muted hover:bg-hov"
        >
          <Plus size={16} /> Añadir datos del cliente
        </button>
        {dialog}
      </div>
    );
  }

  const nextDue = nextDueOf(project);
  const overdue = isOverdue(nextDue, today);
  const editButton = (
    <button
      onClick={() => setEditing(true)}
      className="-m-1.5 grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-hov"
      aria-label={`Editar los datos de ${project.name}`}
    >
      <Pencil size={16} />
    </button>
  );

  return (
    <article
      className={`rounded-3xl bg-surface p-5 shadow-card ${
        wide ? "mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-8" : "flex flex-col gap-4"
      }`}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          {wide ? (
            <StatePill state={client.state} />
          ) : (
            <div className="flex min-w-0 items-center gap-3">
              <Cover theme={project.theme} className="size-12 shrink-0 rounded-2xl" />
              <div className="min-w-0">
                <h2 className="text-xl font-semibold tracking-tight break-words">
                  <Link href={projectPath(project)} className="hover:underline">
                    {project.name}
                  </Link>
                </h2>
                <div className="mt-1">
                  <StatePill state={client.state} />
                </div>
              </div>
            </div>
          )}
          {editButton}
        </div>

        {client.status && <p className="whitespace-pre-line break-words">{client.status}</p>}

        {client.next && (
          <div className="flex gap-3 rounded-2xl bg-col p-3.5">
            <ArrowRight size={18} className="mt-0.5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="text-sm text-muted">Ahora toca</p>
              <p className="whitespace-pre-line break-words font-medium">{client.next}</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4">
        {client.contacts.map((c, i) => (
          <Contact key={i} contact={c} />
        ))}

        {(client.fee || nextDue || client.web) && (
          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-sm">
            {(client.fee || nextDue) && (
              <span className="flex items-center gap-2">
                <Euro size={16} className="shrink-0 text-muted" />
                <span>
                  {client.fee}
                  {client.fee && nextDue && " · "}
                  {nextDue && (
                    <span className={overdue ? "font-medium text-red-500" : ""}>
                      {overdue ? "vencido el " : "próximo pago, "}
                      {dayFormat.format(new Date(nextDue + "T00:00:00Z"))}
                    </span>
                  )}
                </span>
              </span>
            )}
            {client.web && (
              <a href={client.web} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2 hover:underline">
                <Globe size={16} className="shrink-0 text-muted" />
                <span className="truncate">{new URL(client.web).hostname.replace(/^www\./, "")}</span>
              </a>
            )}
          </div>
        )}
      </div>
      {dialog}
    </article>
  );
}

function StatePill({ state }: { state: ClientState }) {
  const s = CLIENT_STATES.find((x) => x.id === state) ?? CLIENT_STATES[CLIENT_STATES.length - 1];
  return (
    <span
      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium"
      style={{ background: `${s.color}26` }}
    >
      <span className="size-2 rounded-full" style={{ background: s.color }} />
      {s.label}
    </span>
  );
}

const ACTION =
  "flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-chip px-2 py-2.5 text-sm font-medium transition-colors hover:bg-chip2";

function Contact({ contact: c }: { contact: ClientContact }) {
  return (
    <div>
      <p className="break-words">
        <span className="font-semibold">{c.name || "Contacto"}</span>
        {c.role && <span className="text-muted"> · {c.role}</span>}
      </p>
      {c.phone && <p className="text-lg tabular-nums">{c.phone}</p>}
      {c.email && <p className="break-all text-sm text-muted">{c.email}</p>}
      {(c.phone || c.email) && (
        <div className="mt-2.5 flex gap-1.5 sm:gap-2">
          {c.phone && (
            <>
              <a href={telHref(c.phone)} className={ACTION}>
                <Phone size={16} /> Llamar
              </a>
              <a href={whatsappHref(c.phone)} target="_blank" rel="noreferrer" className={ACTION}>
                <MessageCircle size={16} /> WhatsApp
              </a>
            </>
          )}
          {c.email && (
            <a href={`mailto:${c.email}`} className={ACTION}>
              <Mail size={16} /> Correo
            </a>
          )}
        </div>
      )}
    </div>
  );
}
