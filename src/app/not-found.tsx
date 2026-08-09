import Link from "next/link";

export default function NotFound() {
  return (
    <main className="simple-page">
      <p className="eyebrow">Weeklight</p>
      <h1>That page isn’t in your planner.</h1>
      <Link href="/">Return to your week</Link>
    </main>
  );
}
