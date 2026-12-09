import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import BrandMark from "@/components/BrandMark";

export const dynamic = "force-dynamic";

const INPUT =
  "w-full rounded-xl border border-line bg-field px-3.5 py-2.5 text-base outline-none focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10 sm:text-[15px]";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const session = await auth();
  if (session?.login) redirect("/");

  const { error } = await searchParams;

  async function login(formData: FormData) {
    "use server";
    await signIn("credentials", {
      username: String(formData.get("username") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: "/",
    });
  }

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-background p-4">
      <div className="w-full max-w-sm rounded-3xl bg-surface p-8 text-center shadow-card">
        <BrandMark className="mx-auto mb-5 size-10" />
        <h1 className="text-2xl font-bold tracking-tight">NeumorPanel</h1>
        <p className="mt-1 text-muted">Los proyectos de NeumorStudio</p>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error === "CredentialsSignin"
              ? "El usuario o la contraseña no son correctos."
              : "No se pudo iniciar sesión. Inténtalo de nuevo."}
          </p>
        )}

        <form action={login} className="mt-6 flex flex-col gap-3 text-left">
          <input
            name="username"
            autoFocus
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            required
            className={INPUT}
            placeholder="Usuario"
          />
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={INPUT}
            placeholder="Contraseña"
          />
          <button className="mt-1 w-full rounded-2xl bg-ink py-3.5 font-medium text-onink transition hover:opacity-90 active:scale-[0.98]">
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}
