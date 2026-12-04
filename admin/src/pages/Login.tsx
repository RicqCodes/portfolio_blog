import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Lock, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { loginSchema, type LoginFormData } from "@/lib/validations";
import Wordmark from "@/components/Brand/Wordmark";
import HelmMark from "@/components/Brand/HelmMark";
import ContainerChip from "@/components/Project/ContainerChip";
import type { ContainerColor } from "@/types/project.types";
import toast from "react-hot-toast";

const DECK: ContainerColor[][] = [
  ["mustard"],
  ["teal", "rust"],
  ["cobalt", "cream", "signal"],
];

const FIELD =
  "h-12 w-full rounded-xl border bg-white/60 px-4 text-[15px] text-ink placeholder:text-ink/40 transition-colors focus:border-ink/50 focus:outline-none focus:ring-2 focus:ring-amber/60";

function ContainerDeck() {
  return (
    <div className="flex flex-col items-start gap-1.5" aria-hidden="true">
      {DECK.map((row, i) => (
        <div key={i} className="flex gap-1.5">
          {row.map((color) => <ContainerChip key={color} color={color} code=" " />)}
        </div>
      ))}
      <div className="mt-1 h-2 w-[312px] rounded-b-[14px] bg-gradient-to-b from-[#1c2a40] to-[#0f1828]" />
    </div>
  );
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data.username, data.password);
      navigate("/posts");
    } catch {
      toast.error("Invalid credentials");
    }
  };

  return (
    <div className="fixed inset-0 overflow-y-auto">
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 h-[34vh] bg-[repeating-linear-gradient(180deg,rgba(243,236,223,0.035)_0_1px,transparent_1px_14px)] [mask-image:linear-gradient(180deg,transparent,black_40%)]"
        aria-hidden="true"
      />

      <div className="relative flex min-h-full items-center justify-center px-5 py-10 sm:px-8">
        <div className="grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="hidden space-y-8 lg:block">
            <Wordmark size="lg" showTag={false} />
            <div className="space-y-4">
              <p className="ws-kicker">Harbour office</p>
              <h1 className="ws-h1 max-w-lg text-[52px] sm:text-[52px]">Load the cargo. Write the Logbook.</h1>
              <p className="max-w-md text-lg text-paper/65">
                Projects, Logbook posts and case studies for the Will Ships site.
              </p>
            </div>
            <ContainerDeck />
          </div>

          <div className="mx-auto w-full max-w-md lg:mx-0 lg:ml-auto">
            <div className="mb-8 flex justify-center lg:hidden">
              <Wordmark showTag={false} />
            </div>

            <div className="relative rounded-[8px_22px_22px_8px] bg-paper p-6 text-ink shadow-[0_40px_70px_-30px_rgba(0,0,0,0.95)] sm:p-9 lg:-rotate-[0.6deg]">
              <span
                className="absolute left-5 top-6 h-3.5 w-3.5 rounded-full bg-night shadow-[0_0_0_3px_#ffb347] sm:left-6 sm:top-8"
                aria-hidden="true"
              />
              <div className="space-y-7 pl-6 sm:pl-7">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-rust">Admin</p>
                  <h2 className="ws-h1 mt-2 text-[30px] text-ink sm:text-[34px]">Sign in</h2>
                  <p className="mt-1.5 text-[15px] text-ink/65">Only the harbour master gets past here.</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div className="space-y-1.5">
                    <label htmlFor="username" className="flex items-center gap-2 text-sm font-semibold text-ink/80">
                      <User className="h-4 w-4 text-rust" />
                      Username
                    </label>
                    <input
                      id="username"
                      type="text"
                      {...register("username")}
                      className={`${FIELD} ${errors.username ? "border-rust" : "border-ink/15"}`}
                      autoComplete="username"
                      aria-invalid={errors.username ? "true" : "false"}
                      aria-describedby={errors.username ? "username-error" : undefined}
                    />
                    {errors.username && (
                      <p id="username-error" className="text-sm font-medium text-rust" role="alert">
                        {errors.username.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="password" className="flex items-center gap-2 text-sm font-semibold text-ink/80">
                      <Lock className="h-4 w-4 text-rust" />
                      Password
                    </label>
                    <input
                      id="password"
                      type="password"
                      {...register("password")}
                      className={`${FIELD} ${errors.password ? "border-rust" : "border-ink/15"}`}
                      autoComplete="current-password"
                      aria-invalid={errors.password ? "true" : "false"}
                      aria-describedby={errors.password ? "password-error" : undefined}
                    />
                    {errors.password && (
                      <p id="password-error" className="text-sm font-medium text-rust" role="alert">
                        {errors.password.message}
                      </p>
                    )}
                  </div>

                  <button type="submit" disabled={isSubmitting} className="ws-btn ws-btn-primary h-12 w-full text-[15px]">
                    {isSubmitting ? (
                      <>
                        <HelmMark className="h-5 w-5 animate-[spin_2.4s_linear_infinite]" />
                        <span>Signing in…</span>
                      </>
                    ) : (
                      <>
                        <span>Sign in</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
