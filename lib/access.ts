import "server-only";
import { mutateDB, readDB } from "./db";
import type { Member } from "./types";

const same = (a?: string, b?: string) => !!a && !!b && a.toLowerCase() === b.toLowerCase();

/**
 * Se llama al iniciar sesión. La cuenta del panel (AUTH_USER) tiene su ficha
 * de miembro: si aún no existe, se crea (o se reutiliza un hueco «Persona 1/2»).
 * El resto de miembros del equipo solo sirven para repartir tareas.
 */
export async function ensureMember(login: string): Promise<boolean> {
  return mutateDB((db) => {
    let m = db.members.find((x) => same(x.github, login));
    if (!m) {
      m = db.members.find((x) => !x.github && (x.id === "m1" || x.id === "m2"));
      if (m) {
        m.name = login;
      } else {
        m = { id: crypto.randomUUID(), name: login, theme: "purple" };
        db.members.push(m);
      }
    }
    m.github = login;
    return true;
  });
}

/** ¿Sigue teniendo acceso esta cuenta? (por si han borrado su ficha) */
export async function isAllowed(login: string): Promise<Member | null> {
  const db = await readDB();
  return db.members.find((x) => same(x.github, login)) ?? null;
}
