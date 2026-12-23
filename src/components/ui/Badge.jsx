const STATUS_MAP = {
  pending: {
    label: "قيد الانتظار",
    color: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
  },
  preparing: {
    label: "قيد التحضير",
    color: "bg-blue-100 text-blue-700",
    dot: "bg-blue-500",
  },
  ready: {
    label: "جاهز",
    color: "bg-purple-100 text-purple-700",
    dot: "bg-purple-500",
  },
  completed: {
    label: "مكتمل",
    color: "bg-red-100 text-red-700",
    dot: "bg-red-500",
  },
  cancelled: {
    label: "ملغي",
    color: "bg-red-100 text-red-700",
    dot: "bg-red-500",
  },
};

const PAYMENT_MAP = {
  cash: { label: "نقداً", color: "bg-slate-100 text-slate-700" },
  bankak: { label: "بنكك", color: "bg-blue-100 text-blue-700" },
};

export default function Badge({ type = "status", value, className = "" }) {
  const map = type === "payment" ? PAYMENT_MAP : STATUS_MAP;
  const config = map[value] || {
    label: value,
    color: "bg-slate-100 text-slate-600",
    dot: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${config.color} ${className}`}
    >
      {config.dot && (
        <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      )}
      {config.label}
    </span>
  );
}

export { STATUS_MAP, PAYMENT_MAP };
