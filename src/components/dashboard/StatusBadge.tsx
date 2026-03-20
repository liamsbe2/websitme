export function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    sent: 'bg-blue-100 text-blue-700',
    replied: 'bg-green-100 text-green-700',
    not_interested: 'bg-gray-100 text-gray-600',
    new: 'bg-slate-100 text-slate-600',
    contacted: 'bg-blue-100 text-blue-700',
    interested: 'bg-purple-100 text-purple-700',
    meeting: 'bg-orange-100 text-orange-700',
    won: 'bg-green-100 text-green-700',
    lost: 'bg-red-100 text-red-600',
  };
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${colors[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}
