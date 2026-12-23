import { useState } from "react";
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "../hooks/useCategories";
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
import { Plus, Pencil, Trash2, FolderTree, Package } from "lucide-react";

const categorySchema = z.object({
  name: z
    .string()
    .min(1, "اسم التصنيف مطلوب")
    .max(100, "اسم التصنيف طويل جداً"),
});

export default function Categories() {
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useCategories();
  const categories = data?.data || [];

  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categorySchema),
  });

  const openCreateForm = () => {
    setEditingCategory(null);
    reset({ name: "" });
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setEditingCategory(category);
    reset({ name: category.name });
    setShowForm(true);
  };

  const onSubmit = async (formData) => {
    try {
      if (editingCategory) {
        await updateMutation.mutateAsync({
          id: editingCategory.id,
          data: formData,
        });
        toast.success("تم تحديث التصنيف بنجاح");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("تم إنشاء التصنيف بنجاح");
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
      toast.success("تم حذف التصنيف بنجاح");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في الحذف");
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div />
        <Button onClick={openCreateForm}>
          <Plus className="w-4 h-4" />
          إضافة تصنيف
        </Button>
      </div>

      {/* Table */}
      <Card padding={false}>
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={5} cols={3} />
          </div>
        ) : categories.length === 0 ? (
          <div className="py-12">
            <EmptyState
              icon={FolderTree}
              title="لا توجد تصنيفات"
              action={
                <Button onClick={openCreateForm}>
                  <Plus className="w-4 h-4" /> إضافة تصنيف
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-slate-500 bg-slate-50/80">
                  <th className="py-3.5 px-4 text-right font-medium">
                    التصنيف
                  </th>
                  <th className="py-3.5 px-4 text-center font-medium">
                    عدد المنتجات
                  </th>
                  <th className="py-3.5 px-4 text-center font-medium">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center">
                          <FolderTree className="w-4 h-4 text-red-600" />
                        </div>
                        <span className="text-sm font-semibold text-slate-800">
                          {category.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                        <Package className="w-4 h-4 text-slate-400" />
                        {category.product_count}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => openEditForm(category)}
                          className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(category)}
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
        )}
      </Card>

      {/* Category Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editingCategory ? "تعديل التصنيف" : "إضافة تصنيف جديد"}
        size="sm"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="category-name"
            label="اسم التصنيف"
            placeholder="مثال: برجر"
            error={errors.name?.message}
            {...register("name")}
          />

          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              className="flex-1"
              loading={createMutation.isPending || updateMutation.isPending}
            >
              {editingCategory ? "تحديث التصنيف" : "إضافة التصنيف"}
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
        title="حذف التصنيف"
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
