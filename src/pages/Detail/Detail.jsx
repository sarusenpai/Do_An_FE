import React, { useEffect, useState } from "react";
import {
  Breadcrumb,
  Carousel,
  Image,
  Rate,
  InputNumber,
  Card,
  Spin,
  Empty,
  notification,
  Tag,
  Select,
} from "antd";
import { HeartOutlined, ShareAltOutlined } from "@ant-design/icons";
import { LiaShoppingBasketSolid } from "react-icons/lia";
import { createAverageRate } from "../../ultis/createIcon";
import { FaCheckCircle, FaShippingFast } from "react-icons/fa";
import { IoMdSettings } from "react-icons/io";
import {
  IoShieldCheckmark,
  IoPricetagOutline,
  IoNotifications,
} from "react-icons/io5";
import RateList from "../../components/RateList";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { getDetailProduct } from "../../redux/product/product.thunk";
import isEmpty from "lodash/isEmpty";
import { formatPrice } from "../../helpers/formatPrice";
import { addToCart } from "../../redux/cart/cart.slice";
import confetti from "canvas-confetti";

const { Option } = Select;

const Detail = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { productDetail, isLoading } = useSelector((state) => state.product);
  const [product, setProduct] = useState({
    productId: "",
    name: "",
    image: "",
    price: "",
    size: "",
    quantity: 1,
  });
  const [selectedVariant, setSelectedVariant] = useState(null);

  const { slug } = useParams();

  useEffect(() => {
    if (slug) {
      dispatch(getDetailProduct(slug));
    }
  }, [slug]);

  useEffect(() => {
    if (!isEmpty(productDetail)) {
      const firstVariant = productDetail.variants[0];
      setProduct((prev) => ({
        ...prev,
        productId: productDetail._id,
        name: productDetail.name,
        image: productDetail.mainImage.url,
        price: firstVariant?.price || productDetail.price,
        size: firstVariant?.size || "",
      }));
      setSelectedVariant(firstVariant);
    }
  }, [productDetail]);

  const openNotification = () => {
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.7 },
      colors: ["#FFDD59", "#FCD25A", "#FFD966", "#F4C542", "#FBBF24"],
    });

    notification.success({
      message: (
        <div className="text-sm md:text-xl mb-2 text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-orange-600 font-bold">
          Thêm vào giỏ hàng thành công!
        </div>
      ),
      description: (
        <>
          <div className="flex items-center space-x-4 mt-2">
            <div className="relative flex-shrink-0">
              <img
                src={product.image}
                alt={product.name}
                className="w-28 h-28 object-cover rounded-xl shadow-lg transform transition-transform duration-300 hover:scale-105"
              />
              <div className="absolute -top-3 -right-3 bg-yellow-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md animate-bounce">
                <FaCheckCircle className="inline-block mr-1 text-lg" /> Đã thêm
              </div>
            </div>
            <div className="flex-1">
              <h4 className="truncate-2-lines text-base font-semibold mb-2 text-gray-900 line-clamp-2">
                {product.name}
              </h4>
              {product.size && (
                <div className="flex items-center mb-2">
                  <p className="text-xs text-gray-600 mr-2">Kích thước:</p>
                  <span className="text-sm text-yellow-700 font-bold">
                    {product.size}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-base font-semibold text-rose-800">
                  {formatPrice(product.price)} đ
                </span>
                <span className="text-sm text-gray-500">
                  Số lượng: {product.quantity}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate("/cart")}
            className="mt-4 w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-5 py-3 rounded-full text-base font-semibold flex items-center justify-center transition-transform duration-300 hover:scale-105 shadow-lg"
          >
            <LiaShoppingBasketSolid className="mr-2 text-2xl" /> Xem giỏ hàng
          </button>
        </>
      ),
      icon: (
        <IoNotifications className="animate-pulse text-yellow-500 text-2xl" />
      ),
      placement: "topRight",
      duration: 5,
      style: {
        width: "450px",
        padding: "20px",
        borderRadius: "15px",
      },
    });
  };

  const handleVariantChange = (size) => {
    const variant = productDetail.variants.find((v) => v.size === size);
    if (variant) {
      setSelectedVariant(variant);
      setProduct((prev) => ({
        ...prev,
        size: variant.size,
        price: variant.price,
      }));
    }
  };

  const handleAddCart = () => {
    if (!product.size && productDetail.variants.length > 0) {
      notification.warning({
        message: "Vui lòng chọn size",
        placement: "top",
      });
      return;
    }

    if (selectedVariant && product.quantity > selectedVariant.quantity) {
      notification.warning({
        message: "Số lượng vượt quá tồn kho",
        placement: "top",
      });
      return;
    }

    dispatch(addToCart(product));
    openNotification();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center flex-col h-screen">
        <Spin size="large" />
      </div>
    );
  }

  if (isEmpty(productDetail)) return <Empty className="mt-24" />;

  return (
    <>
      <Breadcrumb
        className="py-2"
        items={[
          { title: "Trang chủ" },
          { title: "Sản phẩm" },
          { title: "Chi tiết sản phẩm" },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="product-images">
          <div className="relative h-[500px] mb-4">
            <Carousel autoplay arrows className="!h-full rounded-lg bg-gray-50">
              {productDetail.images.map((image, index) => (
                <div key={index} className="h-[500px]">
                  <img
                    src={image.url}
                    alt={`Product-${index}`}
                    className="w-full h-full object-contain"
                  />
                </div>
              ))}
            </Carousel>
          </div>
          <div className="flex justify-center space-x-2 overflow-x-auto py-2">
            <Image.PreviewGroup>
              <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                <Image
                  width={80}
                  height={80}
                  src={productDetail.mainImage.url}
                  alt="Main Product"
                  className="object-cover w-full h-full"
                />
              </div>
              {productDetail.images.map((image, index) => (
                <div
                  key={index}
                  className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0"
                >
                  <Image
                    width={80}
                    height={80}
                    src={image.url}
                    alt={`Product-${index}`}
                    className="object-cover w-full h-full"
                  />
                </div>
              ))}
            </Image.PreviewGroup>
          </div>
        </div>

        <div className="product-info">
          <Card className="mb-6 shadow-md hover:shadow-lg transition-shadow duration-300">
            <h1 className="text-base md:text-xl font-bold mb-4">
              {productDetail.name}
            </h1>
            {productDetail.tags?.length > 0 && (
              <div className="mb-4">
                {productDetail.tags.map((tag, index) => (
                  <Tag
                    key={index}
                    color={
                      tag === "HOT" ? "red" : tag === "NEW" ? "green" : "blue"
                    }
                  >
                    {tag}
                  </Tag>
                ))}
              </div>
            )}
            <div className="bg-gradient-to-r from-white to-gray-100 p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 mb-4">
              <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-pink-500">
                {formatPrice(product.price)}đ
              </div>
            </div>
            {productDetail.variants.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold mb-2">Size: {product.size}</h3>
                <Select
                  placeholder="Chọn kích thước"
                  onChange={handleVariantChange}
                  value={product.size || null}
                  className="w-full"
                  size="middle"
                >
                  {productDetail.variants.map((variant) => (
                    <Select.Option key={variant.size} value={variant.size}>
                      {variant.size} - {formatPrice(variant.price)}đ
                      {/* ({variant.quantity} sản phẩm) */}
                    </Select.Option>
                  ))}
                </Select>
              </div>
            )}
            <div className="mb-6">
              <h3 className="font-semibold mb-2">
                Số lượng: {product.quantity}
              </h3>
              <InputNumber
                size="middle"
                min={1}
                max={selectedVariant?.quantity || 999}
                value={product.quantity}
                onChange={(value) =>
                  setProduct((prev) => ({ ...prev, quantity: value }))
                }
                className="w-40"
              />
              {/* {selectedVariant && (
                <div className="text-sm text-gray-500 mt-1">
                  Còn lại: {selectedVariant.quantity} sản phẩm
                </div>
              )} */}
            </div>
            <div className="flex space-x-4 mb-6">
              <button
                onClick={handleAddCart}
                className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-5 py-3 rounded-full text-base font-semibold flex items-center justify-center transition-transform duration-300 hover:scale-105 shadow-lg"
              >
                <LiaShoppingBasketSolid className="mr-2 text-2xl" /> Thêm giỏ
                hàng
              </button>
              <button className="w-12 h-12 flex items-center justify-center border border-gray-300 rounded-md">
                <HeartOutlined className="text-xl text-gray-500" />
              </button>
              <button className="w-12 h-12 flex items-center justify-center border border-gray-300 rounded-md">
                <ShareAltOutlined className="text-xl text-gray-500" />
              </button>
            </div>

            <div className="font-semibold mb-2">Lợi ích khi mua hàng</div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <FaShippingFast className="text-[#19c37d]" /> Miễn phí giao hàng
                24h
              </div>
              <div className="flex items-center gap-2">
                <IoMdSettings className="text-[#19c37d]" /> Dịch vụ vượt trội,
                sửa chữa tại nhà
              </div>
              <div className="flex items-center gap-2">
                <IoPricetagOutline className="text-[#19c37d]" /> Giá cả hợp lí
              </div>
              <div className="flex items-center gap-2">
                <IoShieldCheckmark className="text-[#19c37d]" /> Cam kết hàng
                chính hãng
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-12">
        <Card className="shadow-md hover:shadow-lg transition-shadow duration-300">
          <h2 className="text-2xl font-bold mb-4">Mô tả sản phẩm</h2>
          <div
            dangerouslySetInnerHTML={{ __html: productDetail.description }}
            className="prose max-w-none"
          />
        </Card>
      </div>

      <div className="mt-12">
        <RateList {...{ product: productDetail }} />
      </div>
    </>
  );
};

export default Detail;
