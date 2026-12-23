import {
  DollarSign,
  ShoppingCart,
  Clock,
  CheckCircle,
  TrendingUp,
  ArrowUpLeft,
} from "lucide-react";
import { useDashboardStats, useDashboardCharts } from "../hooks/useDashboard";
import { useInView } from "../hooks/useInView";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import EmptyState from "../components/ui/EmptyState";
import { CardSkeleton } from "../components/ui/Skeleton";
import { useNavigate } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleString("ar-EG", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatChartDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("ar-EG", { day: "numeric", month: "short" });
};

const PIE_COLORS = ["#10b981", "#6366f1"];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: "rgba(15, 23, 42, 0.95)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(148, 163, 184, 0.2)",
          borderRadius: "12px",
          padding: "12px 16px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
          direction: "rtl",
        }}
      >
        <p
          style={{
            color: "#94a3b8",
            fontSize: "12px",
            marginBottom: "6px",
            fontFamily: "Cairo",
          }}
        >
          {label}
        </p>
        {payload.map((item, index) => (
          <p
            key={index}
            style={{
              color: item.color?.includes("url")
                ? "#10b981"
                : item.color || "#10b981",
              fontSize: "14px",
              fontWeight: "700",
              fontFamily: "Cairo",
            }}
          >
            {formatCurrency(item.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const PieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div
        style={{
          background: "rgba(15, 23, 42, 0.95)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(148, 163, 184, 0.2)",
          borderRadius: "12px",
          padding: "12px 16px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
          direction: "rtl",
        }}
      >
        <p
          style={{
            color: "#f8fafc",
            fontSize: "13px",
            fontWeight: "700",
            fontFamily: "Cairo",
          }}
        >
          {data.name}
        </p>
        <p
          style={{
            color: data.payload.fill,
            fontSize: "14px",
            fontWeight: "700",
            fontFamily: "Cairo",
          }}
        >
          {formatCurrency(data.value)}
        </p>
        <p
          style={{
            color: "#94a3b8",
            fontSize: "11px",
            fontFamily: "Cairo",
          }}
        >
          {data.payload.orders_count} طلب
        </p>
      </div>
    );
  }
  return null;
};

const renderPieLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent < 0.05) return null;

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      style={{ fontSize: "13px", fontWeight: "700", fontFamily: "Cairo" }}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const AnimatedChartWrapper = ({ children, height }) => {
  const { ref, isInView } = useInView({ threshold: 0.1 });
  return (
    <div
      ref={ref}
      style={{
        width: "100%",
        height: height || "100%",
        opacity: isInView ? 1 : 0,
        transition: "opacity 0.5s ease-in",
      }}
    >
      {isInView && children}
    </div>
  );
};

export default function Dashboard() {
  const { data, isLoading, error } = useDashboardStats();
  const { data: chartData, isLoading: chartsLoading } = useDashboardCharts();
  const navigate = useNavigate();
  const stats = data?.data;
  const charts = chartData?.data;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState title="حدث خطأ" description="لم نتمكن من تحميل الإحصائيات" />
    );
  }

  const statCards = [
    {
      label: "مبيعات اليوم",
      value: formatCurrency(stats?.today_sales),
      icon: DollarSign,
      color: "bg-red-100 text-red-700",
      iconBg: "bg-red-500",
    },
    {
      label: "طلبات اليوم",
      value: stats?.today_orders || 0,
      icon: ShoppingCart,
      color: "bg-blue-100 text-blue-700",
      iconBg: "bg-blue-500",
    },
    {
      label: "طلبات معلقة",
      value: stats?.pending_orders || 0,
      icon: Clock,
      color: "bg-amber-100 text-amber-700",
      iconBg: "bg-amber-500",
    },
    {
      label: "طلبات مكتملة",
      value: stats?.completed_orders || 0,
      icon: CheckCircle,
      color: "bg-purple-100 text-purple-700",
      iconBg: "bg-purple-500",
    },
  ];

  // Prepare chart data
  const lineChartData =
    charts?.monthly_sales?.map((item) => ({
      name: formatChartDate(item.date),
      المبيعات: item.sales,
    })) || [];

  const pieChartData = (() => {
    if (!charts?.payment_methods?.length) return [];
    const grouped = {
      cash: { name: "نقداً", value: 0, orders_count: 0 },
      bankak: { name: "بنكك", value: 0, orders_count: 0 },
    };
    charts.payment_methods.forEach((item) => {
      const key = item.method === "cash" ? "cash" : "bankak";
      grouped[key].value += item.total_amount;
      grouped[key].orders_count += item.orders_count;
    });
    return Object.values(grouped).filter((d) => d.value > 0);
  })();

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <Card
            key={index}
            className="hover:shadow-md transition-shadow duration-200"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold text-slate-800 mt-1">
                  {stat.value}
                </p>
              </div>
              <div
                className={`w-12 h-12 rounded-2xl ${stat.iconBg} flex items-center justify-center shadow-sm`}
              >
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart - Monthly Sales */}
        <Card className="lg:col-span-2" padding={false}>
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-red-600" />
              مبيعات الشهر
            </h3>
            <p className="text-xs text-slate-400 mt-1">آخر 30 يوم</p>
          </div>
          <div className="p-4" style={{ direction: "ltr" }}>
            {chartsLoading ? (
              <div className="h-[280px] flex items-center justify-center">
                <div className="w-8 h-8 border-3 border-red-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : lineChartData.length > 0 ? (
              <AnimatedChartWrapper height={280}>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart
                    data={lineChartData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="lineGradient"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="0"
                      >
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e2e8f0"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{
                        fontSize: 11,
                        fill: "#94a3b8",
                        fontFamily: "Cairo",
                      }}
                      tickLine={false}
                      axisLine={{ stroke: "#e2e8f0" }}
                      interval={Math.ceil(lineChartData.length / 8)}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#94a3b8" }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) =>
                        v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v
                      }
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="المبيعات"
                      stroke="url(#lineGradient)"
                      strokeWidth={3}
                      dot={{
                        r: 4,
                        fill: "#10b981",
                        stroke: "#fff",
                        strokeWidth: 2,
                      }}
                      activeDot={{
                        r: 7,
                        fill: "#10b981",
                        stroke: "#fff",
                        strokeWidth: 3,
                        filter: "drop-shadow(0 0 6px rgba(16,185,129,0.5))",
                      }}
                      animationDuration={2000}
                      animationEasing="ease-in-out"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </AnimatedChartWrapper>
            ) : (
              <div className="h-[280px] flex items-center justify-center">
                <EmptyState title="لا توجد بيانات" />
              </div>
            )}
          </div>
        </Card>

        {/* Pie Chart - Payment Methods */}
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800">طرق الدفع</h3>
            <p className="text-xs text-slate-400 mt-1">بنكك vs نقداً</p>
          </div>
          <div className="p-4 flex flex-col items-center justify-center">
            {chartsLoading ? (
              <div className="h-[280px] flex items-center justify-center">
                <div className="w-8 h-8 border-3 border-red-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : pieChartData.length > 0 ? (
              <AnimatedChartWrapper height={280}>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={renderPieLabel}
                      outerRadius={100}
                      innerRadius={40}
                      dataKey="value"
                      animationBegin={300}
                      animationDuration={1500}
                      animationEasing="ease-out"
                      stroke="none"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                          style={{
                            filter: `drop-shadow(0 4px 8px ${PIE_COLORS[index % PIE_COLORS.length]}40)`,
                          }}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      iconSize={10}
                      formatter={(value) => (
                        <span
                          style={{
                            color: "#475569",
                            fontSize: "13px",
                            fontFamily: "Cairo",
                            fontWeight: "600",
                          }}
                        >
                          {value}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </AnimatedChartWrapper>
            ) : (
              <div className="h-[280px] flex items-center justify-center">
                <EmptyState title="لا توجد بيانات" />
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <Card className="lg:col-span-2" padding={false}>
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800">آخر الطلبات</h3>
            <button
              onClick={() => navigate("/orders")}
              className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1 cursor-pointer"
            >
              عرض الكل
              <ArrowUpLeft className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-x-auto">
            {stats?.recent_orders?.length > 0 ? (
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-slate-500 bg-slate-50/50">
                    <th className="py-3 px-4 text-right font-medium">
                      رقم الطلب
                    </th>
                    <th className="py-3 px-4 text-right font-medium">
                      التاريخ
                    </th>
                    <th className="py-3 px-4 text-right font-medium">
                      الإجمالي
                    </th>
                    <th className="py-3 px-4 text-right font-medium">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {stats.recent_orders.map((order) => (
                    <tr
                      key={order.id}
                      onClick={() => navigate(`/orders/${order.id}`)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 text-sm font-semibold text-slate-800">
                        #{order.order_number}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-500">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-slate-700">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3 px-4">
                        <Badge value={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-12">
                <EmptyState
                  title="لا توجد طلبات"
                  description="ابدأ بإنشاء طلب جديد من نقاط البيع"
                />
              </div>
            )}
          </div>
        </Card>

        {/* Top Products */}
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-red-600" />
              الأكثر مبيعاً
            </h3>
          </div>
          <div className="p-4">
            {stats?.top_products?.length > 0 ? (
              <div className="space-y-3">
                {stats.top_products.map((product, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-red-100 text-red-700 rounded-lg flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-700 truncate">
                        {product.product_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {product.total_quantity} مبيعة
                      </p>
                    </div>
                    <p className="text-sm font-bold text-red-600">
                      {formatCurrency(product.total_revenue)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="لا توجد مبيعات" />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
