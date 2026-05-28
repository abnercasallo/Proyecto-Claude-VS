export default function GroupsLoading() {
  return (
    <div className="min-h-screen bg-gray-50 animate-pulse">
      <div className="bg-white px-4 py-4 shadow-sm">
        <div className="h-7 w-24 rounded bg-gray-200" />
      </div>
      <div className="space-y-3 p-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
            <div className="h-10 w-10 rounded-full bg-gray-200" />
            <div className="h-4 flex-1 rounded bg-gray-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
