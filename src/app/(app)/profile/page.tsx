import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/avatar";
import { logOut } from "@/actions/auth";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .single();

  const name = profile?.full_name ?? "";
  const email = profile?.email ?? user.email ?? "";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white px-4 py-4 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900">Perfil</h1>
      </header>

      <main className="space-y-4 p-4">
        {/* Avatar */}
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-white p-6 shadow-sm">
          <Avatar name={name || email} size="lg" />
          <div className="text-center">
            <p className="font-semibold text-gray-900">{name || "Sin nombre"}</p>
            <p className="text-sm text-gray-400">{email}</p>
          </div>
        </div>

        {/* Editar nombre */}
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-gray-700">Editar nombre</h2>
          <ProfileForm currentName={name} />
        </section>

        {/* Cerrar sesión */}
        <form action={logOut}>
          <button
            type="submit"
            className="w-full rounded-2xl bg-red-50 py-4 text-sm font-semibold text-red-600 hover:bg-red-100"
          >
            Cerrar sesión
          </button>
        </form>
      </main>
    </div>
  );
}
