export default function StatusBadge({ status }: { status: string }) {
    const colors: Record<string, string> = {
      PENDING: "bg-amber-100 text-amber-800",
      PAID: "bg-green-100 text-green-800",
      OVERDUE: "bg-red-100 text-red-800",
      DRAFT: "bg-gray-100 text-gray-600",
    };
    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${
          colors[status] || "bg-gray-100 text-gray-600"
        }`}
      >
        {status}
      </span>
    );
  }
  