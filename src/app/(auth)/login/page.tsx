"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

const IS_MOCK_HINT = process.env.NEXT_PUBLIC_AUTH_MODE === "mock";

type AuthMode = "login" | "signup" | "confirm" | "forgot";

const OAUTH_ERROR_LABELS: Record<string, string> = {
  missing_code: "No se recibió el código de autorización de Google.",
  invalid_state: "La sesión de seguridad OAuth no coincidió. Intenta de nuevo.",
  oauth_exchange_failed:
    "No se pudo completar el inicio de sesión con Google. Intenta nuevamente.",
};

function getSafeNextPath(raw: string | null): string {
  if (!raw) return "/notes";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/notes";
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState(IS_MOCK_HINT ? "demo@duynote.cl" : "");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [forgotStep, setForgotStep] = useState<"request" | "confirm">("request");
  const [nextPath, setNextPath] = useState("/notes");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setNextPath(getSafeNextPath(params.get("next")));
    const oauthErr = params.get("error");
    if (oauthErr) {
      setError(
        OAUTH_ERROR_LABELS[oauthErr] ??
          "Ocurrió un problema al iniciar sesión. Intenta nuevamente."
      );
    }
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);

    try {
      if (mode === "confirm") {
        const res = await fetch("/api/auth/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "confirm", email, code }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          message?: string;
        };
        if (!res.ok) {
          setError(data.error ?? "Código inválido o expirado.");
          return;
        }
        setInfo(
          data.message ??
            "Cuenta verificada correctamente. Ya puedes iniciar sesión."
        );
        setCode("");
        setMode("login");
        return;
      }

      if (mode === "forgot") {
        const payload =
          forgotStep === "request"
            ? { action: "request", email }
            : { action: "confirm", email, code, newPassword };
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          message?: string;
        };
        if (!res.ok) {
          setError(data.error ?? "No se pudo procesar tu solicitud.");
          return;
        }
        if (forgotStep === "request") {
          setInfo(
            data.message ??
              "Te enviamos un código de 6 dígitos a tu correo para cambiar tu contraseña."
          );
          setForgotStep("confirm");
          return;
        }
        setInfo(
          data.message ?? "Contraseña actualizada. Ya puedes iniciar sesión."
        );
        setCode("");
        setNewPassword("");
        setForgotStep("request");
        setMode("login");
        return;
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password: password || undefined,
          displayName: displayName || undefined,
          action: mode,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        requiresConfirmation?: boolean;
        message?: string;
      };

      if (!res.ok) {
        setError(data.error ?? "No se pudo iniciar sesión.");
        return;
      }

      if (data.requiresConfirmation) {
        setInfo(
          data.message ??
            "Te enviamos un código de 6 dígitos a tu correo. Ingrésalo aquí para activar tu cuenta."
        );
        setMode("confirm");
        return;
      }

      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Error de red al conectar con el servidor de autenticación.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setResending(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/auth/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resend", email }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error ?? "No se pudo reenviar el código.");
        return;
      }
      setInfo(data.message ?? "Te reenviamos el código a tu correo.");
    } catch {
      setError("Error de red al reenviar el código.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#06070A] text-slate-900 dark:text-white flex flex-col justify-between px-4 py-8 transition-colors">
      <div className="max-w-md w-full mx-auto flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver al sitio principal
        </Link>
        <ThemeToggle />
      </div>

      <main className="max-w-md w-full mx-auto my-8 rounded-3xl bg-white dark:bg-[#11141D] border border-slate-200 dark:border-white/10 p-7 sm:p-8 shadow-apple dark:shadow-apple-dark">
        <div className="flex items-center gap-3 mb-6">
          <img
            src="/duynote-icon.png"
            alt="DuyNote"
            width={40}
            height={40}
            className="w-10 h-10 rounded-xl shadow"
          />
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white">
              DuyNote Cloud
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mode === "confirm"
                ? "Verifica tu cuenta con el código enviado"
                : mode === "forgot"
                  ? "Recuperación segura de contraseña"
                  : "Grabación, transcripción y Notas Inteligentes"}
            </p>
          </div>
        </div>

        {IS_MOCK_HINT && (
          <div className="mb-5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold">
                Modo desarrollo local (Mock Auth)
              </strong>
              <p className="text-amber-800/80 dark:text-amber-200/80 mt-0.5">
                Ingresa cualquier correo (por ejemplo <code>demo@duynote.cl</code>)
                sin contraseña para probar el flujo completo en local.
              </p>
            </div>
          </div>
        )}

        {(mode === "login" || mode === "signup") && (
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-950 p-1 mb-6 border border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                mode === "login"
                  ? "bg-brand-600 text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                mode === "signup"
                  ? "bg-brand-600 text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Crear cuenta (60 min gratis)
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label
                htmlFor="displayName"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Nombre
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="displayName"
                  type="text"
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 pl-9 pr-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@empresa.cl"
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 pl-9 pr-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {(mode === "confirm" ||
            (mode === "forgot" && forgotStep === "confirm")) && (
            <div>
              <label
                htmlFor="otpCode"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Código de verificación (6 dígitos)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="otpCode"
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  pattern="\d{6}"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 pl-9 pr-3 py-2.5 text-sm font-mono tracking-widest text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          )}

          {mode === "forgot" && forgotStep === "confirm" && (
            <div>
              <label
                htmlFor="newPassword"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Nueva contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="newPassword"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 pl-9 pr-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          )}

          {!IS_MOCK_HINT && (mode === "login" || mode === "signup") && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Contraseña
                </label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setForgotStep("request");
                      setError(null);
                      setInfo(null);
                    }}
                    className="text-[11px] font-medium text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 pl-9 pr-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl px-3 py-2"
            >
              {error}
            </p>
          )}

          {info && (
            <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl px-3 py-2">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-60 text-white font-semibold text-sm py-2.5 transition-colors"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {mode === "login"
                ? "Entrar a DuyNote"
                : mode === "signup"
                  ? "Crear cuenta gratuita"
                  : mode === "confirm"
                    ? "Confirmar código y activar"
                    : forgotStep === "request"
                      ? "Enviar código de recuperación"
                      : "Guardar nueva contraseña"}
            </span>
          </button>

          {mode === "confirm" && (
            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                disabled={resending || !email}
                onClick={() => void handleResendCode()}
                className="text-brand-600 dark:text-brand-400 font-medium hover:underline disabled:opacity-50"
              >
                {resending ? "Reenviando..." : "Reenviar código"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Volver a iniciar sesión
              </button>
            </div>
          )}

          {mode === "forgot" && (
            <div className="text-center text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setForgotStep("request");
                  setError(null);
                }}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                ← Volver a iniciar sesión
              </button>
            </div>
          )}
        </form>

        {!IS_MOCK_HINT && (mode === "login" || mode === "signup") && (
          <div className="mt-5 pt-5 border-t border-slate-200 dark:border-white/10">
            <a
              href="/api/auth/oauth/google"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 font-semibold text-sm py-2.5 transition-colors"
            >
              <span>Continuar con Google</span>
            </a>
          </div>
        )}
      </main>

      <footer className="text-center text-xs text-slate-500">
        © {new Date().getFullYear()} DTI DuyvesTI · DuyNote Cloud
      </footer>
    </div>
  );
}
