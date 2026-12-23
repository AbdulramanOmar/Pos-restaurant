import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useOrders, useUpdateOrderStatus } from "../hooks/useOrders";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import { TableSkeleton } from "../components/ui/Skeleton";
import toast from "react-hot-toast";
import {
  Search,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Loader2,
} from "lucide-react";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleString("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const STATUS_OPTIONS = [
  { value: "all", label: "الكل" },
  { value: "pending", label: "قيد الانتظار" },
  { value: "preparing", label: "قيد التحضير" },
  { value: "ready", label: "جاهز" },
  { value: "completed", label: "مكتمل" },
  { value: "cancelled", label: "ملغي" },
];

export default function Orders() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    payment_method: "all",
    page: 1,
  });

  const { data, isLoading } = useOrders(filters);
  const updateStatusMutation = useUpdateOrderStatus();
  const [completingId, setCompletingId] = useState(null);
  const orders = data?.data || [];
  const pagination = data?.pagination;

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleQuickComplete = async (order) => {
    try {
      setCompletingId(order.id);
      await updateStatusMutation.mutateAsync({
        id: order.id,
        status: "completed",
      });
      toast.success(`تم إكمال الطلب #${order.order_number} بنجاح`);
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في إكمال الطلب");
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card>
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="بحث برقم الطلب..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white"
            />
          </div>

          {/* Status Filter */}
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange("status", e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white cursor-pointer"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Payment Filter */}
          <select
            value={filters.payment_method}
            onChange={(e) =>
              handleFilterChange("payment_method", e.target.value)
            }
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white cursor-pointer"
          >
            <option value="all">كل طرق الدفع</option>
            <option value="cash">نقداً</option>
            <option value="bankak">بنكك</option>
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card padding={false}>
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={6} cols={8} />
          </div>
        ) : orders.length === 0 ? (
          <div className="py-12">
            <EmptyState
              icon={ClipboardList}
              title="لا توجد طلبات"
              description="لم يتم العثور على طلبات بالفلاتر المحددة"
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-slate-500 bg-slate-50/80">
                    <th className="py-3.5 px-4 text-right font-medium">
                      رقم الطلب
                    </th>
                    <th className="py-3.5 px-4 text-right font-medium">
                      التاريخ
                    </th>
                    <th className="py-3.5 px-4 text-right font-medium">
                      العناصر
                    </th>
                    <th className="py-3.5 px-4 text-right font-medium">
                      الإجمالي
                    </th>
                    <th className="py-3.5 px-4 text-right font-medium">
                      الدفع
                    </th>
                    <th className="py-3.5 px-4 text-right font-medium">
                      الحالة
                    </th>
                    <th className="py-3.5 px-4 text-right font-medium">
                      الكاشير
                    </th>
                    <th className="py-3.5 px-4 text-center font-medium">
                      إجراءات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      onClick={() => navigate(`/orders/${order.id}`)}
                      className="hover:bg-red-50/30 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 text-sm font-bold text-slate-800">
                        #{order.order_number}
                      </td>
                      <td className="py-3.5 px-4 text-sm text-slate-500">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="py-3.5 px-4 text-sm text-slate-600">
                        {order.items_count} عنصر
                      </td>
                      <td className="py-3.5 px-4 text-sm font-semibold text-slate-700">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge type="payment" value={order.payment_method} />
                        {order.payment_method === "bankak" &&
                          order.payment_reference && (
                            <div
                              className="text-xs text-center text-slate-500 mt-1 font-medium"
                              dir="ltr"
                            >
                              {order.payment_reference}
                            </div>
                          )}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge value={order.status} />
                      </td>
                      <td className="py-3.5 px-4 text-sm text-slate-500">
                        {order.created_by_name}
                      </td>
                      <td
                        className="py-3.5 px-4 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {order.status !== "completed" &&
                        order.status !== "cancelled" ? (
                          <button
                            onClick={() => handleQuickComplete(order)}
                            disabled={completingId === order.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200/60 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                            title="إكمال الطلب مباشرة"
                          >
                            {completingId === order.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5 text-red-600" />
                            )}
                            إكمال
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                  عرض {orders.length} من {pagination.total} طلب
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() =>
                      setFilters((p) => ({
                        ...p,
                        page: Math.max(1, p.page - 1),
                      }))
                    }
                    disabled={pagination.page <= 1}
                    className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-medium text-slate-700 px-3">
                    {pagination.page} / {pagination.totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setFilters((p) => ({
                        ...p,
                        page: Math.min(pagination.totalPages, p.page + 1),
                      }))
                    }
                    disabled={pagination.page >= pagination.totalPages}
                    className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
