import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";

/**
 * El panel tiene una sola cuenta: usuario y contraseña en variables de
 * entorno (AUTH_USER / AUTH_PASSWORD). No hay login social ni cuentas en la
 * base de datos.
 */
function check(username: unknown, password: unknown): string | null {
  const user = process.env.AUTH_USER;
  const pass = process.env.AUTH_PASSWORD;
  if (!user || !pass) return null;
  if (typeof username !== "string" || typeof password !== "string") return null;
  return username === user && password === pass ? user : null;
}

// Parte de la configuración sin acceso a base de datos:
// la usa también proxy.ts para comprobar rápido si hay sesión.
export default {
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      authorize: (c) => {
        const login = check(c?.username, c?.password);
        return login ? { id: login, name: login } : null;
      },
    }),
  ],
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    jwt({ token, user }) {
      // `user` solo llega al iniciar sesión
      if (user?.name) token.login = user.name;
      return token;
    },
    session({ session, token }) {
      session.login = token.login as string | undefined;
      return session;
    },
  },
} satisfies NextAuthConfig;
