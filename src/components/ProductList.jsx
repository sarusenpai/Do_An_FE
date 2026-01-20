import React, { useMemo } from "react";
import { List, Pagination, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import { formatPrice } from "../helpers/formatPrice";

const ProductCard = ({ item, onClick }) => {
  const discountedPrice = useMemo(
    () => item.price + item.price * 0.3,
    [item.price]
  );

  return (
    <div
      className="group cursor-pointer h-full bg-white rounded-lg overflow-hidden transition-all duration-500 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
      onClick={onClick}
    >
      {/* Image Container - Fixed aspect ratio */}
      <div className="relative pt-[100%] overflow-hidden bg-gradient-to-b from-gray-50 to-white">
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.8),transparent)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />

        {/* Product Image - Absolute positioning */}
        <img
          className="absolute inset-0 w-full h-full object-cover p-2 sm:p-4 transition-transform duration-700 group-hover:scale-105"
          src={item?.mainImage?.url}
          alt={item.name}
          loading="lazy"
        />

        {/* Tags Container - Fixed positioning */}
        <div className="absolute top-2 left-2 z-20 flex flex-wrap gap-1 max-w-[calc(100%-4rem)]">
          {item.tags?.includes("HOT") && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] whitespace-nowrap font-medium bg-red-50 text-red-700 border border-red-100">
              HOT
            </span>
          )}
          {item.tags?.includes("NEW") && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] whitespace-nowrap font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
              NEW
            </span>
          )}
        </div>

        {/* Discount Tag - Fixed positioning */}
        <div className="absolute top-2 right-2 z-20">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] whitespace-nowrap font-medium bg-amber-50 text-amber-700 border border-amber-100">
            -30%
          </span>
        </div>

        {/* View Detail Button */}
        <div className="absolute inset-x-2 bottom-2 z-20 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0">
          <button className="w-full px-2 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-gray-800 text-xs font-medium shadow-lg hover:bg-white transition-colors duration-300">
            Xem chi tiết
          </button>
        </div>
      </div>

      {/* Product Info - Fixed height sections */}
      <div className="p-2 flex flex-col min-h-[120px]">
        {/* Product Name - Fixed height */}
        <h3 className="text-[11px] font-medium line-clamp-2 h-8 mb-2 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent uppercase">
          {item.name}
        </h3>

        {/* Price Section - Fixed layout */}
        <div className="flex items-end justify-between mb-2">
          <div className="space-y-0.5">
            <span className="block text-sm font-bold text-rose-600 whitespace-nowrap">
              {formatPrice(item.price)}đ
            </span>
            <span className="block text-[10px] text-gray-400 line-through whitespace-nowrap">
              {formatPrice(discountedPrice)}đ
            </span>
          </div>
          {item.averageRating > 0 && (
            <div className="flex items-center space-x-0.5 flex-shrink-0">
              <span className="text-amber-400">★</span>
              <span className="text-xs text-gray-600 font-medium">
                {item.averageRating.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        {/* Footer Info - Fixed height */}
        <div className="pt-2 mt-auto border-t border-gray-100 flex items-center justify-between">
          <div className="flex-shrink-0">
            <span className="inline-block px-1.5 py-0.5 bg-gray-50 rounded text-[10px] text-gray-600 truncate max-w-[120px]">
              {item.categories?.[0]?.name || "Đèn trang trí"}
            </span>
          </div>

          {/* Stock Status */}
          <span className="text-[10px] text-emerald-600 font-medium flex items-center flex-shrink-0">
            <span className="w-1 h-1 bg-emerald-500 rounded-full mr-1"></span>
            {item.totalQuantity > 0 ? "Còn hàng" : "Hết hàng"}
          </span>
        </div>
      </div>
    </div>
  );
};

const ProductList = ({
  products = [],
  title = "",
  setPagination,
  pagination = {
    page: 1,
    pageSize: 12,
    totalPage: 0,
    totalItems: 0,
  },
  isPagination = true,
  isLoading = false,
}) => {
  const navigate = useNavigate();

  // Responsive grid configuration
  const gridConfig = {
    gutter: [8, 16],
    xs: 2, // 2 columns for extra small screens
    sm: 2, // 2 columns for small screens
    md: 3, // 3 columns for medium screens
    lg: 4, // 4 columns for large screens
    xl: 4, // 4 columns for extra large screens
    xxl: 5, // 5 columns for extra extra large screens
  };

  const handleChangePage = (key, value) => {
    setPagination?.((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <section className="max-w-[1400px] mx-auto px-2 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
      {/* Section Title */}
      {title && (
        <div className="flex items-center justify-between mb-3 sm:mb-4 md:mb-6">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold uppercase">
            {title}
          </h2>
        </div>
      )}

      {/* Products Grid */}
      <List
        grid={gridConfig}
        dataSource={products}
        locale={{
          emptyText: (
            <div className="text-center py-6 sm:py-8 text-gray-500">
              Không có sản phẩm nào
            </div>
          ),
        }}
        renderItem={(item) => (
          <List.Item>
            <ProductCard
              item={item}
              onClick={() => navigate(`/detail/${item.slug}`)}
            />
          </List.Item>
        )}
      />

      {/* Pagination */}
      {products?.length > 0 && pagination.totalPage > 1 && isPagination && (
        <div className="mt-4 sm:mt-6 md:mt-8 flex justify-center sm:justify-end">
          <Pagination
            current={pagination.page}
            pageSize={pagination.pageSize}
            total={pagination.totalItems}
            onChange={(page) => handleChangePage("page", page)}
            onShowSizeChange={(_, size) => handleChangePage("pageSize", size)}
            defaultCurrent={1}
            showSizeChanger={false}
            className="shadow-sm"
            size="small"
            responsive
          />
        </div>
      )}
    </section>
  );
};

export default ProductList;
