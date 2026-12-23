import { useState } from "react";
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Clock,
  CalendarDays,
  CalendarRange,
  Calendar,
  BarChart3,
  Wallet,
} from "lucide-react";
import { useReports } from "../hooks/useReports";
import { useInView } from "../hooks/useInView";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  RadialBarChart,
  RadialBar,
} from "recharts";

const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return "SDG 0.00";
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

const PERIOD_TABS = [
  { key: "today", label: "اليوم", icon: CalendarDays },
  { key: "week", label: "الأسبوع", icon: CalendarRange },
  { key: "month", label: "الشهر", icon: Calendar },
];

const CATEGORY_COLORS = [
  "#10b981",
  "#6366f1",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#06b6d4",
  "#84cc16",
];

const PIE_COLORS = ["#10b981", "#6366f1"];

const STATUS_CONFIG = {
  pending: { label: "قيد الانتظار", color: "#f59e0b", fill: "#fef3c7" },
  preparing: { label: "قيد التحضير", color: "#3b82f6", fill: "#dbeafe" },
  ready: { label: "جاهز", color: "#8b5cf6", fill: "#ede9fe" },
  completed: { label: "مكتمل", color: "#10b981", fill: "#d1fae5" },
  cancelled: { label: "ملغي", color: "#ef4444", fill: "#fee2e2" },
};

const ChartTooltip = ({ active, payload, label, isCurrency = true }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="chart-tooltip-label">{label}</p>
        {payload.map((item, index) => (
          <p
            key={index}
            className="chart-tooltip-value"
            style={{
              color: item.color?.includes("url")
                ? "#10b981"
                : item.color || "#10b981",
            }}
          >
            {item.name}: {isCurrency ? formatCurrency(item.value) : item.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const PieTooltipContent = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="chart-tooltip">
        <p
          className="chart-tooltip-label"
          style={{ color: "#f8fafc", fontWeight: 700 }}
        >
          {data.name}
        </p>
        <p className="chart-tooltip-value" style={{ color: data.payload.fill }}>
          {formatCurrency(data.value)}
        </p>
      </div>
    );
  }
  return null;
};

const renderDonutLabel = ({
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
      style={{ fontSize: "12px", fontWeight: "700", fontFamily: "Cairo" }}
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

export default function Reports() {
  const [period, setPeriod] = useState("today");
  const { data, isLoading, error } = useReports(period);

  const report = data?.data;

  const formatTimelineLabel = (label) => {
    if (period === "today") {
      const hour = parseInt(label);
      const ampm = hour >= 12 ? "م" : "ص";
      const h = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
      return `${h}${ampm}`;
    }
    const d = new Date(label);
    return d.toLocaleDateString("ar-EG", { day: "numeric", month: "short" });
  };

  const summaryCards = report
    ? [
        {
          label: "إجمالي المبيعات",
          value: formatCurrency(report.summary.total_sales),
          icon: DollarSign,
          gradient: "from-red-500 to-teal-600",
          iconBg: "bg-red-400/20",
        },
        {
          label: "عدد الطلبات",
          value: report.summary.total_orders,
          icon: ShoppingCart,
          gradient: "from-blue-500 to-indigo-600",
          iconBg: "bg-blue-400/20",
        },
        {
          label: "متوسط قيمة الطلب",
          value: formatCurrency(report.summary.avg_order_value),
          icon: TrendingUp,
          gradient: "from-violet-500 to-purple-600",
          iconBg: "bg-violet-400/20",
        },
        {
          label: "أعلى ساعة مبيعات",
          value: report.summary.peak_hour
            ? `${report.summary.peak_hour.hour > 12 ? report.summary.peak_hour.hour - 12 : report.summary.peak_hour.hour || 12}:00 ${report.summary.peak_hour.hour >= 12 ? "مساءً" : "صباحاً"}`
            : "—",
          icon: Clock,
          gradient: "from-amber-500 to-orange-600",
          iconBg: "bg-amber-400/20",
        },
      ]
    : [];

  // Prepare chart data
  const timelineData =
    report?.timeline?.map((item) => ({
      name: formatTimelineLabel(item.label),
      المبيعات: item.sales,
      الطلبات: item.orders_count,
    })) || [];

  const topProductsData =
    report?.top_products?.map((item, i) => ({
      name: item.product_name,
      الإيرادات: item.total_revenue,
      الكمية: item.total_quantity,
      fill: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
    })) || [];

  const categorySalesData =
    report?.category_sales?.map((item) => ({
      name: item.category_name,
      value: item.total_revenue,
      quantity: item.total_quantity,
    })) || [];

  const paymentData = (() => {
    if (!report?.payment_methods?.length) return [];
    const grouped = {
      cash: { name: "نقداً", value: 0, orders_count: 0 },
      bankak: { name: "بنكك", value: 0, orders_count: 0 },
    };
    report.payment_methods.forEach((item) => {
      const key = item.method === "cash" ? "cash" : "bankak";
      grouped[key].value += item.total_amount;
      grouped[key].orders_count += item.orders_count;
    });
    return Object.values(grouped).filter((d) => d.value > 0);
  })();

  const statusData =
    report?.status_distribution?.map((item) => {
      const config = STATUS_CONFIG[item.status] || {
        label: item.status,
        color: "#94a3b8",
      };
      return {
        name: config.label,
        value: item.count,
        fill: config.color,
      };
    }) || [];

  // Add total for RadialBar
  const totalOrders = statusData.reduce((sum, s) => sum + s.value, 0);
  const radialData = statusData.map((s) => ({
    ...s,
    fullMark: totalOrders,
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/25">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            التقارير
          </h1>
          <p className="text-sm text-slate-500 mt-1 mr-13">
            تحليل المبيعات والأداء
          </p>
        </div>

        {/* Period Tabs */}
        <div className="flex bg-slate-100 rounded-xl p-1 gap-1">
          {PERIOD_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setPeriod(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 cursor-pointer ${
                period === tab.key
                  ? "bg-white text-red-700 shadow-sm shadow-red-500/10"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-slate-500 font-medium">
              جاري تحميل التقارير...
            </p>
          </div>
        </div>
      ) : error ? (
        <EmptyState title="حدث خطأ" description="لم نتمكن من تحميل التقارير" />
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {summaryCards.map((card, index) => (
              <div
                key={index}
                className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-5 text-white shadow-lg report-card-enter`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div
                  className="absolute top-0 left-0 w-full h-full bg-white/5 backdrop-blur-sm"
                  style={{ clipPath: "circle(80% at 100% 0%)" }}
                />
                <div className="relative z-10">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-white/80 font-medium">
                        {card.label}
                      </p>
                      <p className="text-2xl font-bold mt-2">{card.value}</p>
                    </div>
                    <div
                      className={`w-11 h-11 rounded-xl ${card.iconBg} flex items-center justify-center`}
                    >
                      <card.icon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Timeline Area Chart */}
          <Card padding={false}>
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-red-600" />
                  {period === "today"
                    ? "المبيعات حسب الساعة"
                    : "المبيعات خلال الفترة"}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {period === "today"
                    ? "اليوم"
                    : period === "week"
                      ? "آخر 7 أيام"
                      : "آخر 30 يوم"}
                </p>
              </div>
            </div>
            <div className="p-4" style={{ direction: "ltr" }}>
              {timelineData.length > 0 ? (
                <AnimatedChartWrapper height={320}>
                  <ResponsiveContainer width="100%" height={320}>
                    <AreaChart
                      data={timelineData}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="areaGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#10b981"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="100%"
                            stopColor="#10b981"
                            stopOpacity={0.02}
                          />
                        </linearGradient>
                        <linearGradient
                          id="lineStroke"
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
                        interval={
                          period === "month" ? 4 : period === "today" ? 2 : 0
                        }
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: "#94a3b8" }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) =>
                          v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v
                        }
                      />
                      <Tooltip content={<ChartTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="المبيعات"
                        stroke="url(#lineStroke)"
                        strokeWidth={3}
                        fill="url(#areaGradient)"
                        dot={{
                          r: 3,
                          fill: "#10b981",
                          stroke: "#fff",
                          strokeWidth: 2,
                        }}
                        activeDot={{
                          r: 6,
                          fill: "#10b981",
                          stroke: "#fff",
                          strokeWidth: 3,
                          filter: "drop-shadow(0 0 6px rgba(16,185,129,0.5))",
                        }}
                        animationDuration={2000}
                        animationEasing="ease-in-out"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </AnimatedChartWrapper>
              ) : (
                <div className="h-[320px] flex items-center justify-center">
                  <EmptyState title="لا توجد بيانات لهذه الفترة" />
                </div>
              )}
            </div>
          </Card>

          {/* Two Column Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Products Bar Chart */}
            <Card padding={false}>
              <div className="px-6 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-600" />
                  أعلى المنتجات مبيعاً
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  أعلى 10 منتجات حسب الإيرادات
                </p>
              </div>
              <div className="p-4" style={{ direction: "ltr" }}>
                {topProductsData.length > 0 ? (
                  <AnimatedChartWrapper
                    height={Math.max(280, topProductsData.length * 45)}
                  >
                    <ResponsiveContainer
                      width="100%"
                      height={Math.max(280, topProductsData.length * 45)}
                    >
                      <BarChart
                        data={topProductsData}
                        layout="vertical"
                        margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                      >
                        <defs>
                          <linearGradient
                            id="barGradient"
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
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          tick={{ fontSize: 11, fill: "#94a3b8" }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(v) =>
                            v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v
                          }
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          tick={{
                            fontSize: 12,
                            fill: "#475569",
                            fontFamily: "Cairo",
                          }}
                          tickLine={false}
                          axisLine={false}
                          width={100}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar
                          dataKey="الإيرادات"
                          fill="url(#barGradient)"
                          radius={[0, 8, 8, 0]}
                          barSize={24}
                          animationDuration={1500}
                          animationEasing="ease-out"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </AnimatedChartWrapper>
                ) : (
                  <div className="h-[280px] flex items-center justify-center">
                    <EmptyState title="لا توجد بيانات" />
                  </div>
                )}
              </div>
            </Card>

            {/* Category Sales Donut */}
            <Card padding={false}>
              <div className="px-6 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-violet-600" />
                  المبيعات حسب التصنيف
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  توزيع الإيرادات على التصنيفات
                </p>
              </div>
              <div className="p-4">
                {categorySalesData.length > 0 ? (
                  <AnimatedChartWrapper height={320}>
                    <ResponsiveContainer width="100%" height={320}>
                      <PieChart>
                        <Pie
                          data={categorySalesData}
                          cx="50%"
                          cy="45%"
                          innerRadius={60}
                          outerRadius={110}
                          dataKey="value"
                          labelLine={false}
                          label={renderDonutLabel}
                          animationBegin={200}
                          animationDuration={1500}
                          animationEasing="ease-out"
                          stroke="none"
                        >
                          {categorySalesData.map((_, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={
                                CATEGORY_COLORS[index % CATEGORY_COLORS.length]
                              }
                              style={{
                                filter: `drop-shadow(0 2px 4px ${CATEGORY_COLORS[index % CATEGORY_COLORS.length]}30)`,
                              }}
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<PieTooltipContent />} />
                        <Legend
                          verticalAlign="bottom"
                          iconType="circle"
                          iconSize={8}
                          formatter={(value) => (
                            <span
                              style={{
                                color: "#475569",
                                fontSize: "12px",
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
                  <div className="h-[320px] flex items-center justify-center">
                    <EmptyState title="لا توجد بيانات" />
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Payment Methods & Status Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Payment Methods Pie */}
            <Card padding={false}>
              <div className="px-6 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-red-600" />
                  طرق الدفع
                </h3>
                <p className="text-xs text-slate-400 mt-1">بنكك مقابل نقداً</p>
              </div>
              <div className="p-4">
                {paymentData.length > 0 ? (
                  <div>
                    <AnimatedChartWrapper height={280}>
                      <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                          <Pie
                            data={paymentData}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={95}
                            dataKey="value"
                            labelLine={false}
                            label={renderDonutLabel}
                            animationBegin={400}
                            animationDuration={1500}
                            animationEasing="ease-out"
                            stroke="none"
                          >
                            {paymentData.map((_, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={PIE_COLORS[index % PIE_COLORS.length]}
                                style={{
                                  filter: `drop-shadow(0 4px 8px ${PIE_COLORS[index % PIE_COLORS.length]}40)`,
                                }}
                              />
                            ))}
                          </Pie>
                          <Tooltip content={<PieTooltipContent />} />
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
                    {/* Summary cards below pie */}
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      {paymentData.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/80"
                        >
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: PIE_COLORS[i] }}
                          />
                          <div>
                            <p className="text-xs text-slate-500">
                              {item.name}
                            </p>
                            <p className="text-sm font-bold text-slate-700">
                              {formatCurrency(item.value)}
                            </p>
                            <p className="text-xs text-slate-400">
                              {item.orders_count} طلب
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="h-[280px] flex items-center justify-center">
                    <EmptyState title="لا توجد بيانات" />
                  </div>
                )}
              </div>
            </Card>

            {/* Order Status Distribution */}
            <Card padding={false}>
              <div className="px-6 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-blue-600" />
                  حالات الطلبات
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  توزيع الطلبات حسب الحالة
                </p>
              </div>
              <div className="p-4">
                {statusData.length > 0 ? (
                  <div>
                    <AnimatedChartWrapper height={280}>
                      <ResponsiveContainer width="100%" height={280}>
                        <RadialBarChart
                          cx="50%"
                          cy="50%"
                          innerRadius="25%"
                          outerRadius="90%"
                          data={radialData}
                          startAngle={180}
                          endAngle={-180}
                        >
                          <RadialBar
                            background={{ fill: "#f1f5f9" }}
                            dataKey="value"
                            cornerRadius={8}
                            animationDuration={1500}
                            animationEasing="ease-out"
                          />
                          <Tooltip
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                const d = payload[0].payload;
                                return (
                                  <div className="chart-tooltip">
                                    <p
                                      className="chart-tooltip-label"
                                      style={{
                                        color: "#f8fafc",
                                        fontWeight: 700,
                                      }}
                                    >
                                      {d.name}
                                    </p>
                                    <p
                                      className="chart-tooltip-value"
                                      style={{ color: d.fill }}
                                    >
                                      {d.value} طلب
                                    </p>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                        </RadialBarChart>
                      </ResponsiveContainer>
                    </AnimatedChartWrapper>
                    {/* Legend cards */}
                    <div className="flex flex-wrap gap-2 mt-2 justify-center">
                      {statusData.map((s, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50/80"
                        >
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: s.fill }}
                          />
                          <span className="text-xs font-semibold text-slate-600">
                            {s.name}
                          </span>
                          <span
                            className="text-xs font-bold"
                            style={{ color: s.fill }}
                          >
                            {s.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="h-[280px] flex items-center justify-center">
                    <EmptyState title="لا توجد بيانات" />
                  </div>
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
