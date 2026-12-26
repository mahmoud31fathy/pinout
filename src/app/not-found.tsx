import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page py-16">
      <h1 className="wide text-4xl">This page isn’t in the catalog</h1>
      <p className="mb-6 mt-3 text-lg">The part may have been removed, or the link may be incomplete.</p>
      <Link href="/" className="btn">Browse the catalog</Link>
    </div>
  );
}
