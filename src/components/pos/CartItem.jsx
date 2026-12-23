import { Minus, Plus, X } from "lucide-react";
import { useCart } from "../../context/CartContext";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

export default function CartItem({ item }) {
  const { updateQuantity, removeItem } = useCart();

  return (
    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl group hover:bg-slate-100 transition-colors">
      {/* Info */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-slate-700 truncate">
          {item.name}
        </h4>
        <p className="text-xs text-slate-500 mt-0.5">
          {formatCurrency(item.price)} × {item.quantity}
        </p>
      </div>

      {/* Quantity Controls */}
      <div className="flex items-center gap-1.5 bg-white rounded-lg border border-slate-200 shadow-sm">
        <button
          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
          className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-r-lg transition-colors cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="w-7 text-center text-sm font-bold text-slate-700">
          {item.quantity}
        </span>
        <button
          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
          className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-l-lg transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Total & Delete */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-bold text-slate-700 min-w-[60px] text-left">
          {formatCurrency(item.price * item.quantity)}
        </span>
        <button
          onClick={() => removeItem(item.product_id)}
          className="p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
