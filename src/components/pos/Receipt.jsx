const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

const PAYMENT_LABELS = { cash: "نقداً", bankak: "بنكك" };

export default function Receipt({ order }) {
  if (!order) return null;

  return (
    <div className="print-area font-[Cairo] text-slate-800">
      {/* Header */}
      <div className="text-center border-b border-dashed border-slate-300 pb-4 mb-4">
        <h2 className="text-lg font-bold">🍽️ المطعم</h2>
        <p className="text-xs text-slate-500 mt-1">فاتورة ضريبية مبسطة</p>
        <div className="mt-2 space-y-0.5 text-xs text-slate-600">
          <p>
            طلب رقم: <span className="font-bold">#{order.order_number}</span>
          </p>
          <p>
            {new Date(order.created_at).toLocaleString("ar-EG", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="border-b border-dashed border-slate-300 pb-3 mb-3">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-right py-1.5 font-semibold">المنتج</th>
              <th className="text-center py-1.5 font-semibold">الكمية</th>
              <th className="text-center py-1.5 font-semibold">السعر</th>
              <th className="text-left py-1.5 font-semibold">المجموع</th>
            </tr>
          </thead>
          <tbody>
            {order.items?.map((item) => (
              <tr key={item.id} className="border-b border-slate-50">
                <td className="py-1.5 text-right">{item.product_name}</td>
                <td className="py-1.5 text-center">{item.quantity}</td>
                <td className="py-1.5 text-center">
                  {formatCurrency(item.unit_price)}
                </td>
                <td className="py-1.5 text-left font-medium">
                  {formatCurrency(item.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="space-y-1 text-sm mb-4">
        <div className="flex justify-between">
          <span className="text-slate-500">المجموع الفرعي</span>
          <span>{formatCurrency(order.subtotal)}</span>
        </div>
        {parseFloat(order.discount) > 0 && (
          <div className="flex justify-between text-red-600">
            <span>الخصم</span>
            <span>-{formatCurrency(order.discount)}</span>
          </div>
        )}
        {parseFloat(order.tax) > 0 && (
          <div className="flex justify-between">
            <span className="text-slate-500">الضريبة</span>
            <span>{formatCurrency(order.tax)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-base pt-2 border-t border-dashed border-slate-300">
          <span>الإجمالي</span>
          <span className="text-red-600">{formatCurrency(order.total)}</span>
        </div>
      </div>

      {/* Payment Method */}
      <div className="text-center text-xs text-slate-500 border-t border-dashed border-slate-300 pt-3">
        <p>
          طريقة الدفع:{" "}
          <span className="font-semibold">
            {PAYMENT_LABELS[order.payment_method] || order.payment_method}
          </span>
        </p>
        {order.created_by_name && (
          <p className="mt-0.5">الكاشير: {order.created_by_name}</p>
        )}
        <p className="mt-3 text-slate-400">شكراً لزيارتكم ❤️</p>
      </div>
    </div>
  );
}
