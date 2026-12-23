import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useOrder,
  useUpdateOrderStatus,
  useDeleteOrder,
} from "../hooks/useOrders";
import { usePrintOrder, usePrintSettings } from "../hooks/usePrint";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import { PageSpinner } from "../components/ui/Spinner";
import EmptyState from "../components/ui/EmptyState";
import Receipt from "../components/pos/Receipt";
import Modal from "../components/ui/Modal";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Printer,
  ChefHat,
  CheckCircle,
  XCircle,
  PackageCheck,
  Loader2,
  Trash2,
  AlertTriangle,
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
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const PAYMENT_LABELS = { cash: "نقداً", bankak: "بنكك" };

const STATUS_ACTIONS = {
  pending: [
    {
      status: "completed",
      label: "إكمال الطلب",
      icon: CheckCircle,
      color: "primary",
    },
    {
      status: "cancelled",
      label: "إلغاء الطلب",
      icon: XCircle,
      color: "danger",
    },
  ],
  preparing: [
    {
      status: "completed",
      label: "إكمال الطلب",
      icon: CheckCircle,
      color: "primary",
    },
    {
      status: "cancelled",
      label: "إلغاء الطلب",
      icon: XCircle,
      color: "danger",
    },
  ],
  ready: [
    {
      status: "completed",
      label: "إكمال الطلب",
      icon: CheckCircle,
      color: "primary",
    },
    {
      status: "cancelled",
      label: "إلغاء الطلب",
      icon: XCircle,
      color: "danger",
    },
  ],
  completed: [],
  cancelled: [],
};

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, error } = useOrder(id);
  const updateStatusMutation = useUpdateOrderStatus();
  const deleteOrderMutation = useDeleteOrder();
  const printOrderMutation = usePrintOrder();
  const { data: printSettingsData } = usePrintSettings();
  const printSettings = printSettingsData?.data || {};
  const [showReceipt, setShowReceipt] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const order = data?.data;

  const handleStatusUpdate = async (newStatus) => {
    try {
      const result = await updateStatusMutation.mutateAsync({
        id: parseInt(id),
        status: newStatus,
      });
      toast.success(result.message || "تم تحديث حالة الطلب");
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في تحديث الحالة");
    }
  };

  const handleDeleteOrder = async () => {
    try {
      const result = await deleteOrderMutation.mutateAsync(parseInt(id));
      toast.success(result.message || "تم حذف الطلب بنجاح");
      navigate("/orders");
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في حذف الطلب");
    } finally {
      setShowDeleteConfirm(false);
    }
  };

  if (isLoading) return <PageSpinner />;

  if (error || !order) {
    return (
      <EmptyState
        title="الطلب غير موجود"
        description="لم يتم العثور على هذا الطلب"
        action={
          <Button onClick={() => navigate("/orders")}>العودة للطلبات</Button>
        }
      />
    );
  }

  const actions = STATUS_ACTIONS[order.status] || [];

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate("/orders")}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
      >
        <ArrowRight className="w-4 h-4" />
        العودة للطلبات
      </button>

      {/* Order Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            طلب #{order.order_number}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {formatDate(order.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge value={order.status} className="text-sm px-3 py-1.5" />

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowReceipt(true)}
          >
            <Printer className="w-4 h-4" />
            طباعة
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowDeleteConfirm(true)}
          >
            <Trash2 className="w-4 h-4" />
            حذف
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Info */}
        <Card className="lg:col-span-2">
          <h3 className="font-bold text-slate-800 mb-4">عناصر الطلب</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-slate-500 bg-slate-50 rounded-lg">
                  <th className="py-3 px-4 text-right font-medium rounded-r-lg">
                    المنتج
                  </th>
                  <th className="py-3 px-4 text-center font-medium">الكمية</th>
                  <th className="py-3 px-4 text-center font-medium">السعر</th>
                  <th className="py-3 px-4 text-left font-medium rounded-l-lg">
                    المجموع
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {order.items?.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-4 text-sm font-medium text-slate-700">
                      {item.product_name}
                    </td>
                    <td className="py-3 px-4 text-sm text-center text-slate-600">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-4 text-sm text-center text-slate-600">
                      {formatCurrency(item.unit_price)}
                    </td>
                    <td className="py-3 px-4 text-sm text-left font-semibold text-slate-700">
                      {formatCurrency(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">المجموع الفرعي</span>
              <span className="text-slate-700">
                {formatCurrency(order.subtotal)}
              </span>
            </div>
            {parseFloat(order.discount) > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">الخصم</span>
                <span className="text-red-600">
                  -{formatCurrency(order.discount)}
                </span>
              </div>
            )}
            {parseFloat(order.tax) > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">الضريبة</span>
                <span className="text-slate-700">
                  {formatCurrency(order.tax)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold pt-2 border-t border-dashed border-slate-200">
              <span className="text-slate-800">الإجمالي</span>
              <span className="text-red-600">
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>
        </Card>

        {/* Sidebar Info */}
        <div className="space-y-4">
          {/* Details Card */}
          <Card>
            <h3 className="font-bold text-slate-800 mb-4">تفاصيل الطلب</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">طريقة الدفع</span>
                <span className="font-medium text-slate-700">
                  {PAYMENT_LABELS[order.payment_method]}
                </span>
              </div>
              {order.payment_method === "bankak" && order.payment_reference && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">آخر 4 أرقام</span>
                  <span
                    className="font-medium text-slate-700 tracking-widest"
                    dir="ltr"
                  >
                    {order.payment_reference}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">عدد العناصر</span>
                <span className="font-medium text-slate-700">
                  {order.items?.length || 0} عنصر
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">الكاشير</span>
                <span className="font-medium text-slate-700">
                  {order.created_by_name || "—"}
                </span>
              </div>
            </div>
          </Card>

          {/* Status Actions */}
          {actions.length > 0 && (
            <Card>
              <h3 className="font-bold text-slate-800 mb-4">تحديث الحالة</h3>
              <div className="space-y-2">
                {actions.map((action) => (
                  <Button
                    key={action.status}
                    variant={action.color === "danger" ? "danger" : "primary"}
                    className="w-full"
                    onClick={() => handleStatusUpdate(action.status)}
                    loading={updateStatusMutation.isPending}
                  >
                    <action.icon className="w-4 h-4" />
                    {action.label}
                  </Button>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Receipt Modal */}
      <Modal
        isOpen={showReceipt}
        onClose={() => setShowReceipt(false)}
        title="الفاتورة"
        size="sm"
      >
        <Receipt order={order} />
        <div className="flex gap-3 mt-4">
          <button
            onClick={() => {
              if (printSettings.enabled && order?.id) {
                printOrderMutation
                  .mutateAsync({ orderId: order.id })
                  .then((r) =>
                    r.success
                      ? toast.success("🖨️ تمت الطباعة")
                      : toast.error(r.message),
                  )
                  .catch(() => toast.error("فشلت الطباعة"));
              } else {
                window.print();
              }
            }}
            disabled={printOrderMutation.isPending}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl font-semibold text-sm hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            {printOrderMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Printer className="w-4 h-4" />
            )}
            طباعة
          </button>
          <button
            onClick={() => setShowReceipt(false)}
            className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-200 transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="تأكيد حذف الطلب"
        size="sm"
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">
            هل أنت متأكد من حذف الطلب #{order.order_number}؟
          </h3>
          <p className="text-sm text-slate-500">
            سيتم حذف الطلب وجميع عناصره نهائياً ولا يمكن التراجع عن هذا الإجراء.
          </p>
        </div>
        <div className="flex gap-3 mt-4">
          <button
            onClick={handleDeleteOrder}
            disabled={deleteOrderMutation.isPending}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl font-semibold text-sm hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            {deleteOrderMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            نعم، احذف الطلب
          </button>
          <button
            onClick={() => setShowDeleteConfirm(false)}
            disabled={deleteOrderMutation.isPending}
            className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-50"
          >
            إلغاء
          </button>
        </div>
      </Modal>
    </div>
  );
}
