export default function GroupDetailLoading() {
  return (
    <div className="min-h-screen bg-gray-50 animate-pulse">
      <div className="bg-white px-4 py-4 shadow-sm">
        <div className="h-7 w-40 rounded bg-gray-200" />
      </div>
      <div className="space-y-4 p-4">
        <div className="h-24 rounded-2xl bg-gray-200" />
        <div className="h-40 rounded-2xl bg-gray-200" />
        <div className="h-48 rounded-2xl bg-gray-200" />
      </div>
    </div>
  );
}
