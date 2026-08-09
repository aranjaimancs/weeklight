export default function Loading() {
  return (
    <main className="loading-page" aria-busy="true" aria-label="Opening your planner">
      <span className="loading-mark" aria-hidden="true" />
      <span>Opening your week…</span>
    </main>
  );
}
