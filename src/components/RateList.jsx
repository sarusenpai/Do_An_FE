import {
  Progress,
  Avatar,
  List,
  Rate,
  Space,
  Button,
  Select,
  Card,
  Spin,
  Pagination,
  Image,
} from "antd";
import { createAverageRate, createIcon, SingleStar } from "../ultis/createIcon";
import {
  CameraOutlined,
  CommentOutlined,
  EyeOutlined,
  HighlightOutlined,
} from "@ant-design/icons";
import { useCallback, useState, useEffect } from "react";
import ModalRate from "./Modal/ModalRate";
import { useDispatch, useSelector } from "react-redux";
import isEmpty from "lodash/isEmpty";
import { getReviewProduct } from "../redux/review/review.thunk";
import { formatDateReview } from "../helpers/formatDate";
import { FaQuoteLeft, FaQuoteRight } from "react-icons/fa6";
import { MdVerified, MdDateRange } from "react-icons/md";

const RateList = ({ product }) => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [rate, setRate] = useState(0);
  const [hoverValue, setHoverValue] = useState(0);
  const { reviews, pagination, isLoading, averageRating, rateDistribution } =
    useSelector((state) => state.review);
  const [reviewFilter, setReviewFilter] = useState({
    rate: "",
    hasImage: "",
    hasComment: "",
  });
  const [paginate, setPaginate] = useState({
    page: 1,
    pageSize: 5,
    totalPage: 0,
    totalItems: 0,
  });

  console.log(product);

  const fetchReviews = useCallback(() => {
    if (!isEmpty(product)) {
      dispatch(
        getReviewProduct({
          productId: product?._id,
          page: paginate.page,
          pageSize: paginate.pageSize,
          ...reviewFilter,
        })
      );
    }
  }, [product?._id, paginate.page, paginate.pageSize, reviewFilter, dispatch]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  useEffect(() => {
    if (pagination) {
      setPaginate((prev) => ({
        ...prev,
        page: pagination?.page,
        pageSize: pagination?.pageSize,
        totalPage: pagination?.totalPage,
        totalItems: pagination?.totalItems,
      }));
    }
  }, [pagination]);

  const handleFilterChange = (type, value) => {
    setReviewFilter((prev) => ({
      ...prev,
      [type]: value,
    }));
    setPaginate((prev) => ({
      ...prev,
      page: 1,
    }));
  };

  const ratings = Object.entries(rateDistribution).map(([score, count]) => ({
    score,
    count,
  }));
  const totalRatings = Object.values(rateDistribution).reduce(
    (sum, count) => sum + count,
    0
  );

  return (
    <Card className="mb-6 shadow-xl hover:shadow-2xl transition-shadow duration-300 text-base">
      <h2 className="text-2xl font-bold mb-4">Đánh giá sản phẩm</h2>
      <div className="flex flex-col md:flex-row space-y-8 md:space-y-0 md:space-x-8">
        <ModalRate
          {...{
            open,
            setOpen,
            rate,
            setRate,
            setHoverValue,
            hoverValue,
            product,
          }}
        />
        <div className="md:w-1/3 bg-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-5xl font-bold text-amber-700">
                {parseFloat(averageRating || 0).toFixed(1)}
              </h2>
              <div className="flex justify-center items-center space-x-1">
                <Rate
                  disabled
                  character={({ index }) =>
                    createAverageRate({
                      index: index + 1,
                      rate: parseFloat(averageRating || 0),
                      width: "24px",
                      height: "24px",
                      activeColor: "#feb705",
                    })
                  }
                />
              </div>
              <p className="text-amber-600 mt-2">{reviews.length} đánh giá</p>
            </div>
          </div>
          <div className="mt-4">
            {ratings.map(({ score, count }) => (
              <div key={score} className="flex items-center space-x-2 mb-2">
                <span className="w-12 flex items-center gap-2 text-amber-700">
                  {score} <SingleStar />
                </span>
                <div className="flex-grow">
                  <Progress
                    percent={Math.round((count / totalRatings) * 100)}
                    strokeColor={{
                      "0%": "#f59e0b",
                      "100%": "#d97706",
                    }}
                    trailColor="#fef3c7"
                    showInfo={false}
                    className="w-full"
                  />
                </div>
                <span className="ml-2 w-12 text-right text-amber-700">
                  ({count})
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="md:w-2/3">
          <div className="flex justify-between items-center mb-4">
            <Space wrap>
              <Button
                type={reviewFilter.rate === "" ? "primary" : "default"}
                onClick={() => {
                  handleFilterChange("rate", "");
                  handleFilterChange("hasImage", "");
                  handleFilterChange("hasComment", "");
                }}
                className={
                  reviewFilter.rate === ""
                    ? "bg-amber-600 hover:bg-amber-700 border-amber-600"
                    : "text-amber-600 border-amber-600 hover:text-amber-700 hover:border-amber-700"
                }
              >
                Tất cả
              </Button>
              <Select
                placeholder="Lọc theo đánh giá"
                optionFilterProp="label"
                allowClear
                onChange={(value) => handleFilterChange("rate", value)}
                options={[5, 4, 3, 2, 1].map((score) => ({
                  value: score,
                  label: (
                    <span className="w-12 flex items-center gap-2 text-amber-700">
                      {score} <SingleStar />
                    </span>
                  ),
                }))}
              />
              <Button
                type={reviewFilter.hasImage === "true" ? "primary" : "default"}
                onClick={() => {
                  handleFilterChange(
                    "hasImage",
                    reviewFilter.hasImage === "true" ? "" : "true"
                  );
                }}
                className={
                  reviewFilter.hasImage === "true"
                    ? "bg-amber-600 hover:bg-amber-700 border-amber-600"
                    : "text-amber-600 border-amber-600 hover:text-amber-700 hover:border-amber-700"
                }
              >
                <CameraOutlined /> Có hình
              </Button>
              <Button
                type={
                  reviewFilter.hasComment === "true" ? "primary" : "default"
                }
                onClick={() =>
                  handleFilterChange(
                    "hasComment",
                    reviewFilter.hasComment === "true" ? "" : "true"
                  )
                }
                className={
                  reviewFilter.hasComment === "true"
                    ? "bg-amber-600 hover:bg-amber-700 border-amber-600"
                    : "text-amber-600 border-amber-600 hover:text-amber-700 hover:border-amber-700"
                }
              >
                <CommentOutlined /> Có bình luận
              </Button>
              <Button
                onClick={() => setOpen(true)}
                className="bg-gradient-to-r from-amber-500 to-amber-700 text-white hover:from-amber-600 hover:to-amber-800 border-none"
              >
                <HighlightOutlined /> Viết đánh giá
              </Button>
            </Space>
          </div>
          {reviews.length === 0 ? (
            <>
              <div className="flex items-center justify-center p-8">
                <div className="space-y-2">
                  <div className="text-sm md:text-base italic text-center">
                    Sản phẩm chưa có đánh giá !
                  </div>
                </div>
              </div>
            </>
          ) : (
            <Spin spinning={isLoading}>
              <List
                itemLayout="vertical"
                dataSource={reviews}
                renderItem={(review) => (
                  <Card className="mb-4 shadow-lg hover:shadow-xl transition-all duration-300 w-full border border-amber-100">
                    <div className="flex flex-col space-y-2">
                      <div className="flex items-start space-x-4">
                        <Avatar
                          className="w-12 h-12 border-2 border-amber-200"
                          src={review.user.avatar.url}
                        />
                        <div className="flex-grow">
                          <div className="flex items-center justify-between w-full flex-wrap">
                            <div className="text-base">
                              <div className="flex items-center gap-4 flex-wrap">
                                <div className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-800 font-extrabold text-sm text-center uppercase">
                                  {review.user.name}
                                </div>
                                {review.order && (
                                  <div className="flex items-center gap-1">
                                    <MdVerified className="text-amber-500 text-lg" />
                                    <span className="text-sm text-amber-600 italic">
                                      Đã mua
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="text-sm text-amber-600 flex items-center gap-2">
                              <MdDateRange />
                              {formatDateReview(review.createdAt)}
                            </div>
                          </div>
                          <Rate
                            disabled
                            value={review.rate}
                            character={({ index }) =>
                              createIcon({
                                index: index + 1,
                                rate: review.rate,
                                hoverValue: review.rate,
                                width: "16px",
                                height: "16px",
                                activeColor: "#feb705",
                              })
                            }
                            className="mt-1"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-amber-800 text-base italic p-4 rounded-lg">
                        <FaQuoteLeft className="text-amber-400" />
                        <span>{review.comment}</span>
                        <FaQuoteRight className="text-amber-400" />
                      </div>

                      {review.images && review.images.length > 0 && (
                        <Image.PreviewGroup>
                          <div className="flex flex-wrap gap-2">
                            {review.images.map((image, index) => (
                              <Image
                                key={index}
                                src={image.url}
                                alt={`Review image ${index + 1}`}
                                width={60}
                                height={60}
                                className="rounded-lg"
                                preview={{
                                  maskClassName: "rounded-lg",
                                  mask: (
                                    <div className="flex items-center justify-center w-full h-full bg-black bg-opacity-50 rounded-lg">
                                      <EyeOutlined className="text-white text-2xl" />
                                    </div>
                                  ),
                                }}
                              />
                            ))}
                          </div>
                        </Image.PreviewGroup>
                      )}
                    </div>
                  </Card>
                )}
              />
              <div className="text-right mt-4">
                <Pagination
                  current={paginate.page}
                  pageSize={paginate.pageSize}
                  total={paginate.totalItems}
                  onChange={(page) =>
                    setPaginate((prev) => ({ ...prev, page }))
                  }
                  onShowSizeChange={(_, pageSize) =>
                    setPaginate((prev) => ({ ...prev, pageSize }))
                  }
                  showTotal={(total) => `Tổng ${total} đánh giá`}
                  className="text-amber-700"
                />
              </div>
            </Spin>
          )}
        </div>
      </div>
    </Card>
  );
};

export default RateList;
