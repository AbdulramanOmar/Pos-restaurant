import { LayoutGrid } from "lucide-react";

export default function CategoryFilter({ categories, selected, onSelect }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
      <button
        onClick={() => onSelect(null)}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
          selected === null
            ? "bg-red-600 text-white shadow-lg shadow-red-600/25"
            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-slate-300"
        }`}
      >
        <LayoutGrid className="w-4 h-4" />
        الكل
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className={`px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
            selected === cat.id
              ? "bg-red-600 text-white shadow-lg shadow-red-600/25"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-slate-300"
          }`}
        >
          {cat.name}
          {cat.product_count > 0 && (
            <span
              className={`mr-1.5 text-xs ${selected === cat.id ? "text-red-100" : "text-slate-400"}`}
            >
              ({cat.product_count})
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
