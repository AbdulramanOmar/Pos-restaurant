import { useState, useRef } from "react";
import { useProducts } from "../hooks/useProducts";
import { useCategories } from "../hooks/useCategories";
import { useCreateOrder } from "../hooks/useOrders";
import { useCart } from "../context/CartContext";
import { usePrintOrder, usePrintSettings } from "../hooks/usePrint";
import CategoryFilter from "../components/pos/CategoryFilter";
import ProductGrid from "../components/pos/ProductGrid";
import Cart from "../components/pos/Cart";
import Receipt from "../components/pos/Receipt";
import Modal from "../components/ui/Modal";
import toast from "react-hot-toast";
import { Printer, Loader2 } from "lucide-react";

export default function POS() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const receiptRef = useRef();

  const { items, clearCart } = useCart();

  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];

  const { data: productsData, isLoading: productsLoading } = useProducts({
    category_id: selectedCategory || undefined,
    is_available: "true",
    limit: 100,
  });
  const products = productsData?.data || [];

  const createOrderMutation = useCreateOrder();
  const printOrderMutation = usePrintOrder();
  const { data: printSettingsData } = usePrintSettings();
  const printSettings = printSettingsData?.data || {};

  const handleCheckout = async (paymentMethod, paymentReference = null) => {
    if (items.length === 0) {
      toast.error("يرجى إضافة منتج واحد على الأقل");
      return;
    }

    try {
      const orderData = {
        items: items.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
        payment_method: paymentMethod,
        payment_reference: paymentReference,
        discount: 0,
        tax: 0,
      };

      const result = await createOrderMutation.mutateAsync(orderData);
      setLastOrder(result.data);
      setShowReceipt(true);
      clearCart();
      toast.success(result.message || "تم إنشاء الطلب بنجاح");

      // Silent print automatically if enabled
      if (printSettings.enabled && printSettings.autoPrint && result.data?.id) {
        silentPrint(result.data.id);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في إنشاء الطلب");
    }
  };

  const silentPrint = async (orderId) => {
    try {
      const result = await printOrderMutation.mutateAsync({ orderId });
      if (result.success) {
        toast.success("🖨️ تمت الطباعة بنجاح", { duration: 2000, icon: "✅" });
      } else {
        toast.error(result.message || "فشلت الطباعة الصامتة");
      }
    } catch (err) {
      console.error("[PRINT] Silent print failed:", err);
      toast.error("فشلت الطباعة الصامتة — يمكنك الطباعة يدوياً");
    }
  };

  const handlePrint = () => {
    // Try silent print first, fallback to window.print()
    if (printSettings.enabled && lastOrder?.id) {
      silentPrint(lastOrder.id);
    } else {
      window.print();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 -m-4 lg:-m-8 h-[calc(100vh-73px)]">
      {/* Products Section (Right side in RTL) */}
      <div className="flex-1 lg:w-[60%] flex flex-col p-4 lg:p-6 overflow-hidden">
        {/* Category Filter */}
        <CategoryFilter
          categories={categories}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto mt-4 py-4">
          <ProductGrid products={products} loading={productsLoading} />
        </div>
      </div>

      {/* Cart Section (Left side in RTL) */}
      <div className="lg:w-[40%] bg-white border-r border-slate-100 flex flex-col shadow-sm">
        <Cart
          onCheckout={handleCheckout}
          loading={createOrderMutation.isPending}
        />
      </div>

      {/* Receipt Modal */}
      <Modal
        isOpen={showReceipt}
        onClose={() => setShowReceipt(false)}
        title="الفاتورة"
        size="sm"
      >
        <div ref={receiptRef}>
          <Receipt order={lastOrder} />
        </div>
        <div className="flex gap-3 mt-4 no-print">
          <button
            onClick={handlePrint}
            disabled={printOrderMutation.isPending}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl font-semibold text-sm hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            {printOrderMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Printer className="w-4 h-4" />
            )}
            طباعة الفاتورة
          </button>
          <button
            onClick={() => setShowReceipt(false)}
            className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-200 transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </Modal>
    </div>
  );
}
