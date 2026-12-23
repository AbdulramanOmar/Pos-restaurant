import { useState } from "react";
import { ShoppingCart, Trash2, Banknote, Smartphone } from "lucide-react";
import { useCart } from "../../context/CartContext";
import CartItem from "./CartItem";
import EmptyState from "../ui/EmptyState";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import Input from "../ui/Input";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

export default function Cart({ onCheckout, loading }) {
  const { items, clearCart, subtotal, itemsCount } = useCart();
  const [showBankakModal, setShowBankakModal] = useState(false);
  const [bankakRef, setBankakRef] = useState("");

  const handleBankakSubmit = (e) => {
    e.preventDefault();
    if (!bankakRef || bankakRef.length < 4) return;
    onCheckout("bankak", bankakRef);
    setShowBankakModal(false);
    setBankakRef("");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-red-600" />
          <h2 className="font-bold text-slate-800">السلة</h2>
          {itemsCount > 0 && (
            <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {itemsCount}
            </span>
          )}
        </div>
        {items.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            مسح الكل
          </button>
        )}
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="السلة فارغة"
            description="اضغط على المنتجات لإضافتها"
          />
        ) : (
          items.map((item) => <CartItem key={item.product_id} item={item} />)
        )}
      </div>

      {/* Summary & Checkout */}
      {items.length > 0 && (
        <div className="border-t border-slate-100 p-5 space-y-4">
          {/* Totals */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-slate-500">
              <span>المجموع الفرعي</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-slate-800 pt-2 border-t border-dashed border-slate-200">
              <span>الإجمالي</span>
              <span className="text-red-600">{formatCurrency(subtotal)}</span>
            </div>
          </div>

          {/* Payment Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => onCheckout("cash")}
              loading={loading}
              className="flex-1"
              size="lg"
            >
              <Banknote className="w-5 h-5" />
              نقداً
            </Button>
            <Button
              onClick={() => setShowBankakModal(true)}
              loading={loading}
              className="flex-1 bg-blue-100 text-blue-700 hover:bg-blue-200 border-none"
              size="lg"
            >
              <Smartphone className="w-5 h-5" />
              بنكك
            </Button>
          </div>
        </div>
      )}

      {/* Bankak Modal */}
      <Modal
        isOpen={showBankakModal}
        onClose={() => setShowBankakModal(false)}
        title="الدفع عبر بنكك"
        size="sm"
      >
        <form onSubmit={handleBankakSubmit} className="space-y-4">
          <Input
            id="bankak-ref"
            label="آخر 4 أرقام من عملية التحويل"
            placeholder="مثال: 1234"
            maxLength={4}
            value={bankakRef}
            onChange={(e) => setBankakRef(e.target.value.replace(/\D/g, ""))}
            required
            autoFocus
            dir="ltr"
            className="text-center tracking-widest text-lg font-bold"
          />
          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              disabled={bankakRef.length < 4}
            >
              تأكيد الدفع
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setShowBankakModal(false)}
            >
              إلغاء
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
