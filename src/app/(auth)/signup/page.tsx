import Link from "next/link";
import { SignupForm } from "./signup-form";

export default function SignupPage() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Crear cuenta</h1>
        <p className="mt-1 text-sm text-gray-500">Empieza a dividir gastos</p>
      </div>
      <SignupForm />
      <p className="text-center text-sm text-gray-500">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-medium text-emerald-600 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
