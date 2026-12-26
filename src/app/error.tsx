"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="page py-16">
      <h1 className="wide text-4xl">This page didn’t load</h1>
      <p className="mb-6 mt-3 text-lg">The store couldn’t get its data. Your cart and orders are safe.</p>
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
