"use client";

import { useActionState, useState } from "react";
import { login } from "@/app/login/actions";
import { EyeIcon } from "@/components/eye-icon";
import type { DemoAccount } from "@/lib/users";

const labelClasses = "block text-sm font-medium text-slate-700";
const inputClasses =
  "mt-1 block w-full rounded-lg bg-slate-100 px-3 py-2 text-base text-slate-900 transition-colors focus:bg-slate-200 focus:outline-hidden sm:mt-2 sm:px-4 sm:py-3";

export function LoginForm({ demoAccounts }: { demoAccounts: DemoAccount[] }) {
  const [state, formAction, isPending] = useActionState(login, null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  function fillDemoAccount(account: DemoAccount) {
    setEmail(account.email);
    setPassword(account.password);
  }

  return (
    <>
      <form action={formAction} className="mt-6 mb-5 space-y-3 sm:my-8 sm:space-y-5">
        <div>
          <label htmlFor="email" className={labelClasses}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClasses}
          />
        </div>

        <div>
          <label htmlFor="password" className={labelClasses}>
            Password
          </label>
          <div className="relative">
            {/* Edge adds its own reveal icon, so hide that one. */}
            <input
              id="password"
              name="password"
              type={isPasswordVisible ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${inputClasses} pr-12 sm:pr-12 [&::-ms-reveal]:hidden`}
            />
            <button
              type="button"
              aria-label={isPasswordVisible ? "Hide password" : "Show password"}
              aria-controls="password"
              onClick={() => setIsPasswordVisible((visible) => !visible)}
              className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-r-lg text-slate-500 hover:text-slate-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-600"
            >
              <EyeIcon crossed={isPasswordVisible} />
            </button>
          </div>
        </div>

        <div aria-live="polite">
          {state?.error && !isPending && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {state.error}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full cursor-pointer rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-wait disabled:bg-slate-500 sm:py-3 sm:text-base"
        >
          {isPending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="border-t border-slate-200 pt-4 sm:pt-6">
        <p className="text-center text-sm text-slate-600 lg:text-left">
          Try a demo account, then sign in.
        </p>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:mt-3">
          {demoAccounts.map((account) => (
            <button
              key={account.role}
              type="button"
              onClick={() => fillDemoAccount(account)}
              className="cursor-pointer rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 capitalize hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 sm:py-3"
            >
              {account.role}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
