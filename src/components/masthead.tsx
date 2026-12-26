import Link from "next/link";
import { signOut } from "@/lib/auth-actions";
import { getViewer } from "@/lib/viewer";
import { getCart } from "@/server/cart";

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Pinout, home">
      <svg viewBox="0 0 34 30" width={34} height={30} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.4}>
        {[6, 13, 20, 27].map((x) => <path key={x} d={`M${x + 0.5} 1v5M${x + 0.5} 24v5`} />)}
        <rect x={2} y={6} width={30} height={18} fill="var(--color-signal)" stroke="none" />
        <path d="M2 11a4 4 0 0 1 0 8" fill="#fff" stroke="none" />
      </svg>
      <span className="wide text-2xl">Pinout</span>
    </Link>
  );
}

export async function Masthead() {
  const viewer = await getViewer();
  const itemCount = viewer ? (await getCart(viewer.id)).itemCount : 0;

  return (
    <header className="border-b-2 border-ink">
      <div className="page flex flex-wrap items-center gap-x-6 gap-y-3 py-3">
        <Logo />
        <form action="/" role="search" className="order-last flex w-full md:order-none md:w-auto md:max-w-md md:flex-1">
          <input name="search" type="search" aria-label="Search parts" placeholder="Name, part number or spec" className="input border-r-0" />
          <button className="btn">Search</button>
        </form>
        <nav aria-label="Account" className="ml-auto flex items-center gap-4 font-semibold sm:gap-5">
          {viewer?.role === "admin" && <Link className="hover:underline" href="/admin">Store desk</Link>}
          {viewer && <Link className="hover:underline" href="/orders">Orders</Link>}
          <Link className="hover:underline" href="/cart">
            Cart{itemCount > 0 && <span className="ml-1.5 inline-block min-w-6 bg-signal px-1.5 text-center text-white">{itemCount}<span className="sr-only"> items</span></span>}
          </Link>
          {viewer
            ? <form action={signOut}><button className="hover:underline">Sign out</button></form>
            : <Link className="hover:underline" href="/sign-in">Sign in</Link>}
        </nav>
      </div>
    </header>
  );
}
