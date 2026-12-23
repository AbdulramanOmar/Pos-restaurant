import { useState, useEffect } from "react";
import {
  Printer,
  Settings,
  TestTube,
  Save,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import {
  usePrinters,
  usePrintSettings,
  useUpdatePrintSettings,
  useTestPrint,
} from "../hooks/usePrint";
import toast from "react-hot-toast";

export default function PrintSettings() {
  const {
    data: printersData,
    isLoading: printersLoading,
    refetch: refetchPrinters,
  } = usePrinters();
  const { data: settingsData, isLoading: settingsLoading } = usePrintSettings();
  const updateSettingsMutation = useUpdatePrintSettings();
  const testPrintMutation = useTestPrint();

  const printers = printersData?.data || [];
  const savedSettings = settingsData?.data || {};

  const [form, setForm] = useState({
    enabled: true,
    printerName: "",
    autoPrint: true,
    paperWidth: 80,
    printCustomerReceipt: true,
    printKitchenTicket: true,
    restaurantName: "🍽️ المطعم",
    restaurantPhone: "",
    restaurantAddress: "",
    footerMessage: "شكراً لزيارتكم ❤️",
  });

  // Load saved settings
  useEffect(() => {
    if (savedSettings && Object.keys(savedSettings).length > 0) {
      setForm((prev) => ({ ...prev, ...savedSettings }));
    }
  }, [settingsData]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      await updateSettingsMutation.mutateAsync(form);
      toast.success("تم حفظ إعدادات الطباعة بنجاح");
    } catch {
      toast.error("فشل حفظ الإعدادات");
    }
  };

  const handleTestPrint = async () => {
    try {
      const result = await testPrintMutation.mutateAsync(form.printerName);
      if (result.success) {
        toast.success(result.message || "تمت طباعة الاختبار بنجاح");
      } else {
        toast.error(result.message || "فشل اختبار الطباعة");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "فشل اختبار الطباعة");
    }
  };

  if (settingsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 mx-auto max-w-3xl">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/25">
            <Printer className="w-5 h-5 text-white" />
          </div>
          إعدادات الطباعة
        </h1>
        <p className="text-sm text-slate-500 mt-1 mr-13">
          إعداد الطابعة الحرارية والفواتير
        </p>
      </div>

      {/* Enable/Disable */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800">الطباعة الصامتة</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              طباعة الفواتير تلقائياً بدون نافذة طباعة
            </p>
          </div>
          <button
            onClick={() => handleChange("enabled", !form.enabled)}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 cursor-pointer ${
              form.enabled ? "bg-red-500" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                form.enabled ? "-translate-x-1" : "-translate-x-6"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Printer Selection */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Printer className="w-5 h-5 text-red-600" />
            اختيار الطابعة
          </h3>
          <button
            onClick={() => refetchPrinters()}
            className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-medium cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${printersLoading ? "animate-spin" : ""}`}
            />
            تحديث
          </button>
        </div>

        <select
          value={form.printerName}
          onChange={(e) => handleChange("printerName", e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white cursor-pointer"
        >
          <option value="">الطابعة الافتراضية للنظام</option>
          {printers.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>

        {form.printerName && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-xl">
            <CheckCircle2 className="w-4 h-4" />
            <span>
              الطابعة المختارة: <strong>{form.printerName}</strong>
            </span>
          </div>
        )}

        {/* Test Print Button */}
        <button
          onClick={handleTestPrint}
          disabled={testPrintMutation.isPending}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
        >
          {testPrintMutation.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <TestTube className="w-4 h-4" />
          )}
          اختبار الطباعة
        </button>
      </div>

      {/* Print Options */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <Settings className="w-5 h-5 text-red-600" />
          خيارات الطباعة
        </h3>

        {/* Auto Print */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700">طباعة تلقائية</p>
            <p className="text-xs text-slate-500">
              طباعة الفاتورة تلقائياً بعد إنشاء الطلب
            </p>
          </div>
          <button
            onClick={() => handleChange("autoPrint", !form.autoPrint)}
            className={`relative inline-flex h-6 w-10 items-center rounded-full transition-colors duration-200 cursor-pointer ${
              form.autoPrint ? "bg-red-500" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                form.autoPrint ? "-translate-x-1" : "-translate-x-5"
              }`}
            />
          </button>
        </div>

        {/* Customer Receipt */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700">فاتورة العميل</p>
            <p className="text-xs text-slate-500">
              طباعة فاتورة كاملة بالأسعار والإجمالي
            </p>
          </div>
          <button
            onClick={() =>
              handleChange("printCustomerReceipt", !form.printCustomerReceipt)
            }
            className={`relative inline-flex h-6 w-10 items-center rounded-full transition-colors duration-200 cursor-pointer ${
              form.printCustomerReceipt ? "bg-red-500" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                form.printCustomerReceipt ? "-translate-x-1" : "-translate-x-5"
              }`}
            />
          </button>
        </div>

        {/* Kitchen Ticket */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700">تذكرة المطبخ</p>
            <p className="text-xs text-slate-500">
              طباعة تذكرة مبسطة للمطبخ (أسماء وكميات فقط)
            </p>
          </div>
          <button
            onClick={() =>
              handleChange("printKitchenTicket", !form.printKitchenTicket)
            }
            className={`relative inline-flex h-6 w-10 items-center rounded-full transition-colors duration-200 cursor-pointer ${
              form.printKitchenTicket ? "bg-red-500" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                form.printKitchenTicket ? "-translate-x-1" : "-translate-x-5"
              }`}
            />
          </button>
        </div>

        {/* Paper Width */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            عرض الورق
          </label>
          <select
            value={form.paperWidth}
            onChange={(e) =>
              handleChange("paperWidth", parseInt(e.target.value))
            }
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white cursor-pointer"
          >
            <option value={80}>80mm (XP-80T)</option>
            <option value={58}>58mm</option>
          </select>
        </div>
      </div>

      {/* Restaurant Info */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-800">بيانات المطعم في الفاتورة</h3>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            اسم المطعم
          </label>
          <input
            type="text"
            value={form.restaurantName}
            onChange={(e) => handleChange("restaurantName", e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white"
            placeholder="اسم المطعم"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            رقم الهاتف (اختياري)
          </label>
          <input
            type="text"
            value={form.restaurantPhone}
            onChange={(e) => handleChange("restaurantPhone", e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white"
            placeholder="مثال: 0912345678"
            dir="ltr"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            العنوان (اختياري)
          </label>
          <input
            type="text"
            value={form.restaurantAddress}
            onChange={(e) => handleChange("restaurantAddress", e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white"
            placeholder="عنوان المطعم"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            رسالة أسفل الفاتورة
          </label>
          <input
            type="text"
            value={form.footerMessage}
            onChange={(e) => handleChange("footerMessage", e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white"
            placeholder="شكراً لزيارتكم"
          />
        </div>
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        disabled={updateSettingsMutation.isPending}
        className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white hover:bg-red-700 rounded-xl text-sm font-bold transition-colors cursor-pointer disabled:opacity-50 shadow-lg shadow-red-500/25"
      >
        {updateSettingsMutation.isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Save className="w-4 h-4" />
        )}
        حفظ الإعدادات
      </button>
    </div>
  );
}
