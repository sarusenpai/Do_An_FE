import React, { useEffect, useState } from "react";
import {
  Card,
  Radio,
  Select,
  Space,
  Tag,
  Collapse,
  Empty,
  Breadcrumb,
  Checkbox,
} from "antd";
import { SendOutlined } from "@ant-design/icons";
import ProductList from "../../components/ProductList";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getProductByCategory } from "../../redux/product/product.thunk";

const Category = () => {
  const navigate = useNavigate();
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.category);
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({
    priceRange: null,
    availableTags: [],
    sortOptions: [
      { label: "Mới nhất", value: "newest" },
      { label: "Cũ nhất", value: "oldest" },
      { label: "Giá tăng dần", value: "price_asc" },
      { label: "Giá giảm dần", value: "price_desc" },
    ],
  });
  const [isLoading, setIsloading] = useState(false);
  const [categoryName, setCategoryName] = useState("");

  const [selectedFilters, setSelectedFilters] = useState({
    price: [],
    tags: [],
    sort: "newest",
    categories: [],
  });

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 12,
    totalItems: 0,
    totalPage: 0,
  });

  const fetchProducts = async () => {
    try {
      setIsloading(true);
      const payload = {
        slug,
        page: pagination.page,
        pageSize: pagination.pageSize,
        ...selectedFilters,
      };

      const result = await dispatch(getProductByCategory(payload)).unwrap();

      if (result.success) {
        setCategoryName(result.name);
        setProducts(result.data);
        setPagination((prev) => ({
          ...prev,
          ...result.pagination,
        }));
        setFilters((prev) => ({
          ...prev,
          ...result.filters,
        }));
        setIsloading(false);
      }
    } catch (error) {
      setIsloading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [slug, pagination.page, pagination.pageSize, selectedFilters]);

  const handleFilterChange = (type, value) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [type]: value,
    }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const resetFilters = () => {
    setSelectedFilters({
      price: [],
      tags: [],
      sort: "newest",
      categories: [],
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
    navigate(`/category/${slug}`);
  };

  const categoryItems = categories.map((parentCat) => ({
    key: parentCat._id,
    label: (
      <div className="flex items-center justify-between">
        <span>{parentCat.name}</span>
        <Checkbox
          checked={
            parentCat.children
              ? parentCat.children.every((child) =>
                  selectedFilters.categories.includes(child._id)
                )
              : selectedFilters.categories.includes(parentCat._id)
          }
          indeterminate={
            parentCat.children &&
            parentCat.children.some((child) =>
              selectedFilters.categories.includes(child._id)
            ) &&
            !parentCat.children.every((child) =>
              selectedFilters.categories.includes(child._id)
            )
          }
          onChange={(e) => {
            const childIds =
              parentCat.children?.map((child) => child._id) || [];
            if (e.target.checked) {
              handleFilterChange("categories", [
                ...new Set([
                  ...selectedFilters.categories,
                  ...(childIds.length > 0 ? childIds : [parentCat._id]),
                ]),
              ]);
            } else {
              handleFilterChange(
                "categories",
                selectedFilters.categories.filter(
                  (id) => !(childIds.includes(id) || id === parentCat._id)
                )
              );
            }
          }}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    ),
    children: parentCat.children?.length > 0 && (
      <div className="ml-4 space-y-2">
        {parentCat.children.map((childCat) => (
          <div
            key={childCat._id}
            className="flex items-center justify-between py-1 px-2 hover:bg-slate-50 rounded-md"
          >
            <span className="flex items-center">
              <SendOutlined className="mr-2" />
              {childCat.name}
            </span>
            <Checkbox
              checked={selectedFilters.categories.includes(childCat._id)}
              onChange={(e) => {
                handleFilterChange(
                  "categories",
                  e.target.checked
                    ? [...selectedFilters.categories, childCat._id]
                    : selectedFilters.categories.filter(
                        (id) => id !== childCat._id
                      )
                );
                if (e.target.checked) {
                  navigate(`/category/${childCat.slug}`);
                }
              }}
            />
          </div>
        ))}
      </div>
    ),
  }));

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-4">
      <Breadcrumb
        className="py-2"
        items={[
          { title: "Trang chủ" },
          { title: "Danh mục sản phẩm" },
          { title: categoryName },
        ]}
      />
      <div className="text-sm sm:text-base py-4 flex flex-col lg:flex-row gap-4">
        <div className="w-full lg:w-1/4 space-y-4">
          <Card title="Danh mục sản phẩm" bordered={false}>
            <Collapse
              ghost
              defaultActiveKey={categories.map((cat) => cat._id)}
              items={categoryItems}
            />
          </Card>

          {/* Price Range Card */}
          {filters?.priceRange && (
            <Card title="Khoảng giá" bordered={false}>
              <Radio.Group
                className="w-full"
                value={selectedFilters.price.join(",")}
                onChange={(e) => {
                  const selectedValue = e.target.value;
                  handleFilterChange(
                    "price",
                    selectedValue.split(",").map(Number)
                  );
                }}
              >
                <Space direction="vertical" className="w-full">
                  {filters.priceRange.ranges.map((range, index) => (
                    <Radio
                      key={index}
                      value={range.value.join(",")}
                      className="w-full"
                    >
                      {range.label}
                    </Radio>
                  ))}
                </Space>
              </Radio.Group>
            </Card>
          )}

          {/* Tags Card */}
          {filters?.availableTags?.length > 0 && (
            <Card title="Tags" bordered={false}>
              <div className="flex flex-wrap gap-2">
                {filters.availableTags.map((tag) => (
                  <Tag.CheckableTag
                    key={tag}
                    checked={selectedFilters.tags.includes(tag)}
                    onChange={(checked) => {
                      handleFilterChange(
                        "tags",
                        checked
                          ? [...selectedFilters.tags, tag]
                          : selectedFilters.tags.filter((t) => t !== tag)
                      );
                    }}
                    className="text-sm py-1 px-2 border"
                  >
                    {tag}
                  </Tag.CheckableTag>
                ))}
              </div>
            </Card>
          )}
        </div>
        <div className="flex-grow lg:w-3/4">
          <Card
            title={
              <div className="flex items-center justify-between">
                <span>Danh sách sản phẩm</span>
                <div className="flex items-center gap-4">
                  {(selectedFilters.price.length > 0 ||
                    selectedFilters.tags.length > 0 ||
                    selectedFilters.categories.length > 0 ||
                    selectedFilters.sort !== "newest") && (
                    <span
                      className="text-blue-500 cursor-pointer text-sm"
                      onClick={resetFilters}
                    >
                      Làm mới tất cả
                    </span>
                  )}
                  <Select
                    value={selectedFilters.sort}
                    onChange={(value) => handleFilterChange("sort", value)}
                    options={filters.sortOptions}
                    className="w-40"
                  />
                </div>
              </div>
            }
            bordered={false}
          >
            {products?.length > 0 ? (
              <ProductList
                products={products}
                setPagination={setPagination}
                pagination={pagination}
                isLoading={isLoading}
              />
            ) : (
              <Empty description="Không tìm thấy sản phẩm phù hợp" />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Category;