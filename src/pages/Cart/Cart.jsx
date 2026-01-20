import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Breadcrumb, Table, Empty } from "antd";
import { HomeOutlined, ShoppingOutlined } from "@ant-design/icons";
import { formatPrice } from "../../helpers/formatPrice";
import ModalCheckOut from "../../components/Modal/ModalCheckOut";
import {
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
} from "../../redux/cart/cart.slice";
import { CiSquareMinus, CiSquarePlus, CiSquareRemove } from "react-icons/ci";
import { useNavigate } from "react-router-dom";
import { BsBoxSeam } from "react-icons/bs";
import { MdLocalShipping } from "react-icons/md";

const breadcrumbItems = [
  {
    title: (
      <div className="text-gray-600 text-sm md:text-base cursor-pointer hover:text-gray-800 transition-colors flex items-center gap-1">
        <HomeOutlined /> Trang Chủ
      </div>
    ),
    key: "home",
  },
  {
    title: (
      <div className="text-gray-800 text-sm md:text-base font-medium flex items-center gap-1">
        <BsBoxSeam /> Giỏ hàng
      </div>
    ),
    key: "cart",
  },
];

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products, totalAmount } = useSelector((state) => state.cart.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [open, setOpen] = useState(false);

  const handleIncrement = (productId, size) => {
    dispatch(incrementQuantity({ productId, size }));
  };

  const handleDecrement = (productId, size) => {
    dispatch(decrementQuantity({ productId, size }));
  };

  const handleRemove = (productId, size) => {
    dispatch(removeFromCart({ productId, size }));
  };

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 sm:px-6 lg:px-8 min-h-[60vh] bg-gray-50 mt-16 rounded-md">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold text-gray-800">
                Giỏ hàng của bạn đang trống
              </h2>
              <p className="text-gray-600">
                Hãy thêm sản phẩm vào giỏ hàng để bắt đầu mua sắm!
              </p>
            </div>
          }
        >
          <button
            onClick={() => navigate("/")}
            className="mt-4 inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <ShoppingOutlined className="mr-2" />
            Bắt đầu mua sắm
          </button>
        </Empty>
      </div>
    );
  }

  const columns = [
    {
      title: "Thông tin sản phẩm",
      dataIndex: "product",
      key: "product",
      render: (_, item) => (
        <div className="flex items-center space-x-4">
          <div className="relative group">
            <img
              className="w-20 h-20 object-cover rounded-lg shadow-md group-hover:shadow-lg transition-all duration-300"
              src={item.image}
              alt={item.name}
            />
          </div>
          <div>
            <div className="font-medium text-gray-800 group-hover:text-black transition-colors line-clamp-2 mb-1">
              {item.name}
            </div>
            <div className="text-gray-600 text-sm">
              {item.size && (
                <>
                  Kích thước: <span className="font-medium">{item.size}</span>
                </>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      key: "quantity",
      render: (_, item) => (
        <div className="flex items-center space-x-2 p-2">
          <button
            className="w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 hover:bg-gray-100"
            onClick={() => handleDecrement(item.productId, item.size)}
          >
            <CiSquareMinus className="text-xl text-gray-700" />
          </button>
          <span className="w-8 text-center font-medium text-gray-800">
            {item.quantity}
          </span>
          <button
            className="w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 hover:bg-gray-100"
            onClick={() => handleIncrement(item.productId, item.size)}
          >
            <CiSquarePlus className="text-xl text-gray-700" />
          </button>
        </div>
      ),
    },
    {
      title: "Đơn giá",
      dataIndex: "price",
      key: "price",
      render: (price) => (
        <span className="text-gray-700 font-medium">{formatPrice(price)}đ</span>
      ),
    },
    {
      title: "Thành tiền",
      key: "total",
      render: (_, item) => (
        <span className="text-gray-800 font-bold">
          {formatPrice(item.price * item.quantity)}đ
        </span>
      ),
    },
    {
      title: "",
      key: "remove",
      render: (_, item) => (
        <button
          onClick={() => handleRemove(item.productId, item.size)}
          className="text-red-500 hover:text-red-700 transition-colors p-2 rounded-full hover:bg-gray-100"
        >
          <CiSquareRemove className="text-2xl" />
        </button>
      ),
    },
  ];

  return (
    <>
      <Breadcrumb
        className="py-2"
        items={[{ title: "Trang chủ" }, { title: "Giỏ hàng" }]}
      />
      <ModalCheckOut
        open={open}
        setOpen={setOpen}
        products={products}
        totalAmount={totalAmount}
      />
      <div className="py-4 sm:py-6">
        {/* Desktop view */}
        <div className="hidden md:block">
          <Table
            columns={columns}
            dataSource={products}
            rowKey={(record) => `${record.productId}-${record.size}`}
            pagination={false}
            className="bg-white rounded-lg shadow-lg"
          />
        </div>

        {/* Mobile view */}
        <div className="md:hidden space-y-4">
          {products.map((item) => (
            <div
              key={`${item.productId}-${item.size}`}
              className="bg-white rounded-lg shadow-lg p-4 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center space-x-4">
                <img
                  className="w-24 h-24 object-cover rounded-lg shadow-md"
                  src={item.image}
                  alt={item.name}
                />
                <div className="flex-1 text-sm">
                  <div className="font-bold mb-1 text-gray-800 line-clamp-2">
                    {item.name}
                  </div>
                  <p className="text-gray-600 mb-2">
                    {item.size && (
                      <>
                        Kích thước:{" "}
                        <span className="font-medium">{item.size}</span>
                      </>
                    )}
                  </p>
                  <p className="text-gray-800 font-bold mb-2">
                    {formatPrice(item.price)}đ
                  </p>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2 p-1">
                      <button
                        className="w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 hover:bg-gray-100"
                        onClick={() =>
                          handleDecrement(item.productId, item.size)
                        }
                      >
                        <CiSquareMinus className="text-xl text-gray-700" />
                      </button>
                      <span className="font-medium w-8 text-center text-gray-800">
                        {item.quantity}
                      </span>
                      <button
                        className="w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 hover:bg-gray-100"
                        onClick={() =>
                          handleIncrement(item.productId, item.size)
                        }
                      >
                        <CiSquarePlus className="text-xl text-gray-700" />
                      </button>
                    </div>
                    <button
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-gray-100 rounded-full transition-all duration-300"
                      onClick={() => handleRemove(item.productId, item.size)}
                    >
                      <CiSquareRemove className="text-3xl" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary section */}
        <div className="mt-6 p-6">
          <div className="max-w-md ml-auto">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-lg">
                <span className="text-gray-800 font-medium">Tổng tiền:</span>
                <span className="text-2xl font-bold text-rose-800">
                  {formatPrice(totalAmount)}đ
                </span>
              </div>
              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate("/auth");
                    return;
                  }
                  setOpen(true);
                }}
                className="w-full py-3 px-6 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-base font-bold rounded-full hover:bg-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                <ShoppingOutlined /> Thanh toán
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Cart;
