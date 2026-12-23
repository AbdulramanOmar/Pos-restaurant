import { Plus, Check } from "lucide-react";
import { useCart } from "../../context/CartContext";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

export default function ProductCard({ product }) {
  const { addItem, items } = useCart();
  const inCart = items.find((item) => item.product_id === product.id);

  return (
    <div
      onClick={() => addItem(product)}
      className={`group relative flex flex-col justify-between p-4 rounded-2xl border transition-all duration-200 cursor-pointer select-none min-h-[125px] ${
        inCart
          ? "bg-red-50/50 border-red-500 ring-2 ring-red-500/20 shadow-md shadow-red-500/10"
          : "bg-white border-slate-200/90 hover:border-red-300 hover:shadow-lg hover:shadow-slate-200/50 hover:-translate-y-0.5 active:scale-[0.98]"
      }`}
    >
      {/* In-cart Quantity Badge */}
      {inCart && (
        <div className="absolute -top-2.5 -left-2.5 z-10 flex items-center justify-center min-w-[24px] h-6 px-1.5 bg-red-600 text-white text-xs font-black rounded-full shadow-md border-2 border-white animate-scale-in">
          {inCart.quantity}
        </div>
      )}

      {/* Top Section: Category & Name */}
      <div className="space-y-1.5">
        {product.category_name ? (
          <span
            className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md transition-colors ${
              inCart
                ? "bg-red-200/60 text-red-800"
                : "bg-slate-100 text-slate-500 group-hover:bg-red-50 group-hover:text-red-700"
            }`}
          >
            {product.category_name}
          </span>
        ) : (
          <span className="block h-2" />
        )}

        <h3 className="text-[15px] font-bold text-slate-800 group-hover:text-red-950 line-clamp-2 leading-snug tracking-tight">
          {product.name}
        </h3>
      </div>

      {/* Bottom Section: Price & Quick Action */}
      <div className="flex items-center justify-between pt-3 mt-2 border-t border-slate-100/90">
        <div className="flex flex-col">
          <span className="text-[11px] font-medium text-slate-400">السعر</span>
          <span className="text-base font-extrabold text-red-600 tracking-tight">
            {formatCurrency(product.price)}
          </span>
        </div>

        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${
            inCart
              ? "bg-red-600 text-white shadow-sm ring-2 ring-red-600/30"
              : "bg-slate-100 text-slate-600 group-hover:bg-red-600 group-hover:text-white group-hover:shadow-sm"
          }`}
        >
          {inCart ? (
            <Check className="w-4 h-4 stroke-[2.5]" />
          ) : (
            <Plus className="w-4 h-4 stroke-[2.5]" />
          )}
        </div>
      </div>
    </div>
  );
}
