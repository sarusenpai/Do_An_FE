import React, { useEffect, useState } from "react";
import {
  Card,
  Input,
  Button,
  Upload,
  Select,
  InputNumber,
  Form,
  Space,
  Spin,
  message,
} from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import "react-quill/dist/quill.snow.css";
import { useDispatch, useSelector } from "react-redux";
import { uploadFile } from "../../helpers/uploadCloudinary";
import { useNavigate } from "react-router-dom";
import { getCategoryAdmin } from "../../redux/category/category.thunk";
import { createProduct } from "../../redux/product/product.thunk";
import MarkdownIt from "markdown-it";
import MdEditor from "react-markdown-editor-lite";
import "react-markdown-editor-lite/lib/index.css";

const CreateProduct = () => {
  const mdParser = new MarkdownIt();
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { categoriesAll: categories } = useSelector((state) => state.category);
  const [loading, setLoading] = useState(false);
  const [mainImageList, setMainImageList] = useState([]);
  const [imagesList, setImagesList] = useState([]);
  const [selectedLevel0, setSelectedLevel0] = useState(null);
  const [selectedLevel1, setSelectedLevel1] = useState(null);

  const parentCategories = categories.filter((cat) => cat.parent === null);

  const childCategories =
    categories.find((cat) => cat._id === selectedLevel0)?.children || [];

  useEffect(() => {
    dispatch(getCategoryAdmin());
  }, [dispatch]);

  const handleFormChange = () => {
    const variants = form.getFieldValue("variants") || [];
    if (variants.length > 0) {
      form.setFieldValue("totalQuantity", undefined);
    }
  };

  const handleParentCategoryChange = (value) => {
    setSelectedLevel0(value);
    setSelectedLevel1(null);

    form.setFieldsValue({
      childCategory: undefined,
      categories: value ? [value] : [],
    });
  };

  const handleChildCategoryChange = (value) => {
    setSelectedLevel1(value);
    const parentValue = form.getFieldValue(["categories", 0]);
    form.setFieldsValue({
      categories: [parentValue, value],
    });
  };

  const handleMainImageChange = ({ fileList }) => {
    setMainImageList(fileList);
  };

  const handleImagesChange = ({ fileList }) => {
    setImagesList(fileList);
  };

  const uploadAllImages = async () => {
    let mainImageData = null;
    if (mainImageList[0]?.originFileObj) {
      const mainUploadResult = await uploadFile(mainImageList[0].originFileObj);
      mainImageData = {
        url: mainUploadResult.secure_url,
        publicId: mainUploadResult.public_id,
      };
    }

    const imagesData = await Promise.all(
      imagesList
        .filter((file) => file.originFileObj)
        .map(async (file) => {
          const result = await uploadFile(file.originFileObj);
          return {
            url: result.secure_url,
            publicId: result.public_id,
          };
        })
    );

    return {
      mainImage: mainImageData,
      images: imagesData,
    };
  };

  const handleOnFinish = async (values) => {
    try {
      setLoading(true);
      const uploadedImages = await uploadAllImages();

      const variants = values.variants?.map((variant) => {
        return {
          ...variant,
        };
      });

      let totalQuantity;
      if (variants?.length > 0) {
        totalQuantity = variants.reduce(
          (acc, variant) => acc + (Number(variant.quantity) || 0),
          0
        );
      } else {
        totalQuantity = values.totalQuantity;
      }

      const finalPayload = {
        ...values,
        mainImage: uploadedImages.mainImage,
        images: uploadedImages.images,
        variants,
        totalQuantity,
      };

      delete finalPayload.parentCategory;
      delete finalPayload.childCategory;
      const res = await dispatch(createProduct(finalPayload)).unwrap();
      if (res.success) {
        message.success(res.message);
        setLoading(false);
        navigate("/admin/products");
      }
      return;
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditorChange = ({ html, text }) => {
    form.setFieldsValue({ description: html });
  };

  return (
    <div className="py-6 mx-auto">
      <Card
        title="Tạo sản phẩm mới"
        bordered={false}
        className="shadow-lg w-full"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleOnFinish}
          initialValues={{
            enable: true,
            variants: [],
            tags: [],
          }}
          onValuesChange={handleFormChange}
        >
          {/* Basic Information */}
          <div className="flex gap-4 items-center w-full flex-wrap">
            <Form.Item
              name="name"
              label="Tên sản phẩm"
              className="w-full lg:flex-1"
              rules={[
                { required: true, message: "Vui lòng nhập tên sản phẩm" },
              ]}
            >
              <Input
                size="large"
                placeholder="Nhập tên sản phẩm"
                className="w-full lg:flex-1 rounded-lg border-[#d9d9d9]"
                allowClear
              />
            </Form.Item>
            <Form.Item
              name="price"
              label="Giá cơ bản"
              className="w-full lg:flex-1"
              rules={[
                { required: true, message: "Vui lòng nhập giá sản phẩm" },
              ]}
            >
              <InputNumber
                min={1}
                size="large"
                placeholder="Nhập giá"
                className="w-full"
              />
            </Form.Item>
          </div>

          {/* Categories */}
          <div className="flex gap-4 items-center w-full flex-wrap">
            <Form.Item
              name="parentCategory"
              label="Danh mục (0)"
              className="w-full lg:flex-1"
              rules={[
                {
                  required: true,
                  message: "Vui lòng chọn danh mục",
                },
              ]}
              tooltip="Vui lòng chọn danh mục (0)"
            >
              <Select
                size="large"
                placeholder="Chọn danh mục (0)"
                value={selectedLevel0}
                onChange={handleParentCategoryChange}
                allowClear
              >
                {parentCategories.map((category) => (
                  <Select.Option key={category._id} value={category._id}>
                    {category.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="childCategory"
              label="Danh mục (1)"
              className="w-full lg:flex-1"
              tooltip={!selectedLevel0 ? "Vui lòng chọn danh mục (0)" : ""}
            >
              <Select
                size="large"
                placeholder={
                  selectedLevel0
                    ? "Chọn danh mục (1)"
                    : "Vui lòng chọn danh mục (0)"
                }
                value={selectedLevel1}
                onChange={handleChildCategoryChange}
                disabled={!selectedLevel0}
                allowClear
              >
                {childCategories.map((category) => (
                  <Select.Option key={category._id} value={category._id}>
                    {category.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="categories"
              hidden
              rules={[
                {
                  required: true,
                  message: "Vui lòng chọn danh mục",
                },
              ]}
            >
              <Input />
            </Form.Item>
          </div>

          {/* Images */}
          <div className="flex gap-4 items-center flex-wrap">
            <Form.Item
              name="mainImage"
              label="Ảnh hiển thị"
              className="w-full lg:flex-1"
              rules={[{ required: true, message: "Vui lòng chọn hiển thị" }]}
            >
              <Upload
                listType="picture-card"
                fileList={mainImageList}
                onChange={handleMainImageChange}
                beforeUpload={() => false}
                maxCount={1}
              >
                {mainImageList.length < 1 && (
                  <div>
                    <PlusOutlined />
                    <div className="mt-2">Upload</div>
                  </div>
                )}
              </Upload>
            </Form.Item>

            <Form.Item
              name="images"
              label="Danh sách ảnh"
              rules={[
                { required: true, message: "Vui lòng chọn danh sách ảnh" },
              ]}
              className="w-full lg:flex-1"
            >
              <Upload
                listType="picture-card"
                fileList={imagesList}
                onChange={handleImagesChange}
                beforeUpload={() => false}
                multiple
                maxCount={4}
              >
                {imagesList.length < 4 && (
                  <div>
                    <PlusOutlined />
                    <div className="mt-2">Upload</div>
                  </div>
                )}
              </Upload>
            </Form.Item>
          </div>

          {/* Tags */}
          <div className="flex gap-4 items-center flex-wrap">
            <Form.Item
              rules={[
                {
                  required: true,
                  message: "Vui lòng chọn tag sản phẩm",
                },
              ]}
              name="tags"
              label="Tags"
              className="w-full lg:flex-1"
            >
              <Select size="large" placeholder="Chọn tags">
                <Select.Option value="HOT">HOT</Select.Option>
                <Select.Option value="NEW">NEW</Select.Option>
                <Select.Option value="SALE">SALE</Select.Option>
                <Select.Option value="SELLING">SELLING</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item
              noStyle
              shouldUpdate={(prevValues, currentValues) => {
                return prevValues.variants !== currentValues.variants;
              }}
            >
              {({ getFieldValue }) => {
                const variants = getFieldValue("variants") || [];
                return variants.length === 0 ? (
                  <Form.Item
                    name="totalQuantity"
                    label="Số lượng"
                    className="w-full lg:flex-1"
                    rules={[
                      {
                        required: true,
                        message: "Vui lòng nhập số lượng sản phẩm",
                      },
                    ]}
                  >
                    <InputNumber
                      min={1}
                      size="large"
                      placeholder="Nhập số lượng"
                      className="w-full"
                    />
                  </Form.Item>
                ) : null;
              }}
            </Form.Item>
          </div>

          {/* Variants */}
          <Form.List name="variants">
            {(fields, { add, remove }) => (
              <div className="mb-4">
                <div className="flex justify-between items-center mb-4">
                  <label className="font-medium">Biến thể sản phẩm</label>
                  <Button
                    type="dashed"
                    onClick={() => {
                      add();
                      form.setFieldValue("totalQuantity", undefined);
                    }}
                    icon={<PlusOutlined />}
                  >
                    Thêm biến thể
                  </Button>
                </div>

                {fields.map(({ key, name, ...restField }) => (
                  <Card key={key} className="mb-4" size="small">
                    <div className="flex justify-end mb-2">
                      <Button
                        size="large"
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => remove(name)}
                      />
                    </div>
                    <Space className="w-full" direction="vertical">
                      <div className="flex gap-4 flex-wrap">
                        <Form.Item
                          {...restField}
                          name={[name, "size"]}
                          label="Kích thước"
                          className="w-full mb-0 lg:flex-1"
                          rules={[
                            {
                              required: true,
                              message: "Vui lòng nhập kích thước sản phẩm",
                            },
                          ]}
                        >
                          <Input
                            placeholder="Nhập kích thước"
                            className="rounded-lg border-[#d9d9d9]"
                          />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          name={[name, "price"]}
                          label="Giá"
                          className="w-full mb-0 lg:flex-1"
                          rules={[
                            {
                              required: true,
                              message: "Vui lòng nhập giá biến thể",
                            },
                          ]}
                        >
                          <InputNumber
                            size="large"
                            min={1}
                            className="w-full"
                            placeholder="Nhập giá"
                          />
                        </Form.Item>

                        <Form.Item
                          {...restField}
                          name={[name, "quantity"]}
                          label="Số lượng"
                          className="w-full mb-0 lg:flex-1"
                          rules={[
                            {
                              required: true,
                              message: "Vui lòng số lượng biến thể",
                            },
                          ]}
                        >
                          <InputNumber
                            size="large"
                            min={1}
                            className="w-full"
                            placeholder="Nhập số lượng"
                          />
                        </Form.Item>
                      </div>
                    </Space>
                  </Card>
                ))}
              </div>
            )}
          </Form.List>

          {/* Description */}
          <MdEditor
            style={{ height: "500px" }}
            renderHTML={(text) => mdParser.render(text)}
            onChange={handleEditorChange}
          />
          <Form.Item className="hidden" name="description">
            <Input />
          </Form.Item>
          <button
            className="bg-black hover:bg-slate-800 text-white w-full px-4 py-3 rounded-md uppercase"
            type="submit"
            size="large"
          >
            {loading ? (
              <>
                <Spin /> Đang xử lý...
              </>
            ) : (
              "Thêm sản phẩm"
            )}
          </button>
        </Form>
      </Card>
    </div>
  );
};

export default CreateProduct;
