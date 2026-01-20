import { Card, Skeleton } from "antd";
import React, { useEffect } from "react";
import StatisticalProductSelling from "../../components/StatisticalProductSelling";
import StatisicalRevenue from "../../components/StatisicalRevenue";
import { useDispatch, useSelector } from "react-redux";
import { getStatisticalAdmin } from "../../redux/statistical/statistical.thunk";
import { formatPrice } from "../../helpers/formatPrice";

const StatCard = ({ title, value, icon, bgColor, textColor, isLoading }) => (
  <Card
    className="w-full hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
    bordered={false}
  >
    {isLoading ? (
      <Skeleton active paragraph={{ rows: 1 }} />
    ) : (
      <div className="text-base">
        <div className="font-bold flex justify-between items-center mb-3">
          <div className="text-gray-700">{title}</div>
          <div className={`${bgColor} rounded-lg p-2 shadow-md`}>{icon}</div>
        </div>
        <div className={`font-bold text-2xl ${textColor} tracking-wide`}>
          {value}
        </div>
      </div>
    )}
  </Card>
);

const DashBoard = () => {
  const dispatch = useDispatch();
  const {
    isLoading,
    totalOrders,
    totalProducts,
    totalCustomers,
    totalOrderAmount,
    monthlyRevenue,
    topSellingProducts,
  } = useSelector((state) => state.statistical);

  useEffect(() => {
    dispatch(getStatisticalAdmin());
  }, []);

  const stats = [
    {
      title: "Tổng đơn hàng",
      value: totalOrders,
      bgColor: "bg-emerald-500",
      textColor: "text-emerald-600",
      icon: (
        <svg
          className="w-6 h-6 text-white"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="5"
            y="4"
            width="14"
            height="17"
            rx="2"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M9 9H15"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M9 13H15"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M9 17H13"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      title: "Tổng tiền đơn hàng",
      value: `${formatPrice(totalOrderAmount)} VND`,
      bgColor: "bg-blue-500",
      textColor: "text-blue-600",
      icon: (
        <svg
          className="w-6 h-6 text-white"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.65 1.87 1.96 0 2.4-.98 2.4-1.59 0-.83-.44-1.61-2.67-2.14-2.48-.6-4.18-1.62-4.18-3.67 0-1.72 1.39-2.84 3.11-3.21V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.39 2.67 1.91s4.18 1.39 4.18 3.91c-.01 1.83-1.38 2.83-3.12 3.16z"
            fill="currentColor"
          />
        </svg>
      ),
    },
    {
      title: "Tổng khách hàng",
      value: totalCustomers,
      bgColor: "bg-orange-500",
      textColor: "text-orange-600",
      icon: (
        <svg
          className="w-6 h-6 text-white"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      title: "Tổng sản phẩm",
      value: totalProducts,
      bgColor: "bg-purple-500",
      textColor: "text-purple-600",
      icon: (
        <svg
          className="w-6 h-6 text-white"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3 7L6 4H9C9 4.39397 9.0776 4.78407 9.22836 5.14805C9.37913 5.51203 9.6001 5.84274 9.87868 6.12132C10.1573 6.3999 10.488 6.62087 10.8519 6.77164C11.2159 6.9224 11.606 7 12 7C12.394 7 12.7841 6.9224 13.1481 6.77164C13.512 6.62087 13.8427 6.3999 14.1213 6.12132C14.3999 5.84274 14.6209 5.51203 14.7716 5.14805C14.9224 4.78407 15 4.39397 15 4H18L21 7L20.5 12L18 10.5V20H6V10.5L3.5 12L3 7Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} isLoading={isLoading} />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-3">
          <Card
            className="hover:shadow-lg transition-all duration-300"
            bordered={false}
          >
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              Thống kê doanh thu
            </h2>
            <StatisicalRevenue
              monthlyRevenue={monthlyRevenue}
              isLoading={isLoading}
            />
          </Card>
        </div>

        {/* Top Selling Products */}
        <div className="lg:col-span-2">
          <Card
            className="hover:shadow-lg transition-all duration-300"
            bordered={false}
          >
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              Sản phẩm bán chạy
            </h2>
            <StatisticalProductSelling
              topSellingProducts={topSellingProducts}
              isLoading={isLoading}
            />
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashBoard;
