import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "@/app/login/login-form";
import { Logo } from "@/components/logo";
import { DEMO_ACCOUNTS } from "@/lib/users";
import loginImage from "@/public/login.webp";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col lg:grid lg:grid-cols-20">
      {/* Small screens: pb-6 matches the panel's -mt-6, so it never covers the image. */}
      <div className="bg-neutral-200 pb-6 landscape:hidden lg:hidden">
        <Image
          src={loginImage}
          alt=""
          sizes="(min-width: 1024px) 1px, 100vw"
          loading="eager"
          className="h-auto w-full mask-b-from-90%"
        />
      </div>

      <section className="hidden flex-col justify-between bg-linear-to-b from-white to-neutral-200 to-30% mask-r-from-92% lg:col-span-13 lg:flex">
        <div className="flex items-center gap-5 px-10 py-8 xl:px-16">
          <Logo className="h-10" />
          <div className="border-l border-slate-300 py-0.5 pl-5">
            <h2 className="text-xl leading-tight font-semibold tracking-tight">
              One clear check-in, every month.
            </h2>
            <p className="text-sm leading-tight text-slate-600">
              Scores, feedback and history in one place.
            </p>
          </div>
        </div>
        <Image
          src={loginImage}
          alt="A manager and an employee looking at a monthly review together on a laptop"
          sizes="(min-width: 1024px) 65vw, 1px"
          loading="eager"
          className="h-auto w-full mask-t-from-95%"
        />
      </section>

      <section className="relative -mt-6 flex flex-1 flex-col rounded-t-3xl bg-white px-6 pt-6 pb-8 landscape:mt-0 lg:col-span-7 lg:justify-center lg:rounded-none lg:py-8 xl:px-8">
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-evenly lg:flex-none">
          <div className="flex items-center gap-3 sm:gap-4">
            <Logo markOnly className="h-9 shrink-0 sm:h-11 lg:hidden" />
            <div>
              <h1 className="text-base leading-tight font-semibold tracking-tight sm:text-xl sm:leading-tight">
                Welcome to your check-ins
              </h1>
              <p className="text-sm leading-tight text-slate-600">
                Give or view monthly feedback.
              </p>
            </div>
          </div>
          <LoginForm demoAccounts={DEMO_ACCOUNTS} />
        </div>
      </section>
    </main>
  );
}
