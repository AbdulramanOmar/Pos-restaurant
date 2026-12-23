import { useState } from "react";
import {
  useProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useToggleAvailability,
} from "../hooks/useProducts";
import { useCategories } from "../hooks/useCategories";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Input from "../components/ui/Input";
import EmptyState from "../components/ui/EmptyState";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { TableSkeleton } from "../components/ui/Skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  ToggleLeft,
  ToggleRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const productSchema = z.object({
  name: z.string().min(1, "اسم المنتج مطلوب"),
  price: z.coerce.number().min(0, "السعر يجب أن يكون صفر أو أكثر"),
  description: z.string().optional(),
  category_id: z.coerce.number().optional().nullable(),
  is_available: z.boolean().optional(),
});

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};
export default function Products() {
  const [filters, setFilters] = useState({
    search: "",
    category_id: "",
    page: 1,
  });
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useProducts(filters);
  const products = data?.data || [];
  const pagination = data?.pagination;

  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const deleteMutation = useDeleteProduct();
  const toggleMutation = useToggleAvailability();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
  });

  const openCreateForm = () => {
    setEditingProduct(null);
    reset({
      name: "",
      price: "",
      description: "",
      category_id: "",
      is_available: true,
    });
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingProduct(product);
    reset({
      name: product.name,
      price: parseFloat(product.price),
      description: product.description || "",
      category_id: product.category_id || "",
      is_available: product.is_available,
    });
    setShowForm(true);
  };

  const onSubmit = async (formData) => {
    const payload = {
      ...formData,
      category_id: formData.category_id ? parseInt(formData.category_id) : null,
    };

    try {
      if (editingProduct) {
        await updateMutation.mutateAsync({
          id: editingProduct.id,
          data: payload,
        });
        toast.success("تم تحديث المنتج بنجاح");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("تم إنشاء المنتج بنجاح");
      }
      setShowForm(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success("تم حذف المنتج بنجاح");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في الحذف");
    }
  };

  const handleToggle = async (id) => {
    try {
      const result = await toggleMutation.mutateAsync(id);
      toast.success(result.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ");
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="بحث عن منتج..."
              value={filters.search}
              onChange={(e) =>
                setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))
              }
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white"
            />
          </div>
          <select
            value={filters.category_id}
            onChange={(e) =>
              setFilters((p) => ({
                ...p,
                category_id: e.target.value,
                page: 1,
              }))
            }
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white cursor-pointer"
          >
            <option value="">كل التصنيفات</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <Button onClick={openCreateForm}>
          <Plus className="w-4 h-4" />
          إضافة منتج
        </Button>
      </div>

      {/* Table */}
      <Card padding={false}>
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={6} cols={5} />
          </div>
        ) : products.length === 0 ? (
          <div className="py-12">
            <EmptyState
              icon={Package}
              title="لا توجد منتجات"
              action={
                <Button onClick={openCreateForm}>
                  <Plus className="w-4 h-4" /> إضافة منتج
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-slate-500 bg-slate-50/80">
                    <th className="py-3.5 px-4 text-right font-medium">
                      المنتج
                    </th>
                    <th className="py-3.5 px-4 text-right font-medium">
                      التصنيف
                    </th>
                    <th className="py-3.5 px-4 text-right font-medium">
                      السعر
                    </th>
                    <th className="py-3.5 px-4 text-center font-medium">
                      الحالة
                    </th>
                    <th className="py-3.5 px-4 text-center font-medium">
                      الإجراءات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {product.name}
                          </p>
                          {product.description && (
                            <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                              {product.description}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-sm text-slate-500">
                        {product.category_name || "—"}
                      </td>
                      <td className="py-3.5 px-4 text-sm font-semibold text-red-600">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggle(product.id)}
                          className="cursor-pointer"
                          title={
                            product.is_available
                              ? "إيقاف التوفر"
                              : "تفعيل التوفر"
                          }
                        >
                          {product.is_available ? (
                            <ToggleRight className="w-7 h-7 text-red-500" />
                          ) : (
                            <ToggleLeft className="w-7 h-7 text-slate-300" />
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openEditForm(product)}
                            className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(product)}
                            className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                  عرض {products.length} من {pagination.total}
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
                    className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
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
                    className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Product Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editingProduct ? "تعديل المنتج" : "إضافة منتج جديد"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="product-name"
            label="اسم المنتج"
            placeholder="مثال: برجر دجاج"
            error={errors.name?.message}
            {...register("name")}
          />

          <Input
            id="product-price"
            label="السعر"
            type="number"
            step="0.01"
            placeholder="0.00"
            error={errors.price?.message}
            {...register("price")}
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              الوصف (اختياري)
            </label>
            <textarea
              placeholder="وصف المنتج..."
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white resize-none"
              {...register("description")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              التصنيف
            </label>
            <select
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-500 focus:outline-none bg-white cursor-pointer"
              {...register("category_id")}
            >
              <option value="">بدون تصنيف</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              className="flex-1"
              loading={createMutation.isPending || updateMutation.isPending}
            >
              {editingProduct ? "تحديث المنتج" : "إضافة المنتج"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setShowForm(false)}
            >
              إلغاء
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="حذف المنتج"
        message={
          <>
            هل أنت متأكد من حذف{" "}
            <span className="font-bold text-slate-800">
              "{deleteTarget?.name}"
            </span>
            ؟ هذا الإجراء لا يمكن التراجع عنه.
          </>
        }
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
