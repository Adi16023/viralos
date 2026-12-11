// Shown inside the dashboard shell the moment a sidebar link is clicked, so a
// tab switch responds immediately instead of waiting on the server.
export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-live="polite">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-28 rounded-[1.25rem] bg-surface" />
        ))}
      </div>
      <div className="h-72 rounded-[1.25rem] bg-surface" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-48 rounded-[1.25rem] bg-surface" />
        <div className="h-48 rounded-[1.25rem] bg-surface" />
      </div>
    </div>
  );
}
