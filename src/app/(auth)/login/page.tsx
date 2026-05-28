import Link from "next/link";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Bienvenido</h1>
        <p className="mt-1 text-sm text-gray-500">Inicia sesión en tu cuenta</p>
      </div>
      <LoginForm />
      <p className="text-center text-sm text-gray-500">
        ¿No tienes cuenta?{" "}
        <Link href="/signup" className="font-medium text-emerald-600 hover:underline">
          Regístrate
        </Link>
      </p>
    </div>
  );
}
