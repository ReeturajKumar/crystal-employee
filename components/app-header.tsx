import { logout } from "@/app/login/actions";
import { Avatar } from "@/components/avatar";
import { Logo } from "@/components/logo";
import type { User } from "@/lib/users";

export function AppHeader({ user }: { user: User }) {
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logo className="h-10" />
        <div className="flex items-center gap-3 text-sm">
          <Avatar name={user.name} />
          <div className="hidden sm:block">
            <p className="font-medium">{user.name}</p>
            <p className="text-xs text-neutral-600 capitalize">{user.role}</p>
          </div>
          <form action={logout} className="sm:ml-3">
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-neutral-100 px-3 py-2 font-medium text-neutral-700 hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
