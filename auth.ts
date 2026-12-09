import NextAuth from "next-auth";
import authConfig from "./auth.config";
import { ensureMember } from "./lib/access";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user }) {
      if (!user?.name) return false;
      return ensureMember(user.name);
    },
  },
});
