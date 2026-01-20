import React, { useEffect, useState } from "react";
import {
  Modal,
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
import { deleteFile, uploadFile } from "../../helpers/uploadCloudinary";
import { getCategoryAdmin } from "../../redux/category/category.thunk";
import {
  getProductAdmin,
  updateProduct,
} from "../../redux/product/product.thunk";
import MarkdownIt from "markdown-it";
import MdEditor from "react-markdown-editor-lite";
import "react-markdown-editor-lite/lib/index.css";
import TurndownService from "turndown";

const ModalUpdateProduct = ({
  open = false,
  setOpen,
  width = 1000,
  data = {},
  setData,
}) => {
  const mdParser = new MarkdownIt();
  const turndownService = new TurndownService();
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const { categoriesAll: categories } = useSelector((state) => state.category);
  const { pagination } = useSelector((state) => state.product);
  const [loading, setLoading] = useState(false);
  const [mainImageList, setMainImageList] = useState([]);
  const [imagesList, setImagesList] = useState([]);
  const [selectedLevel0, setSelectedLevel0] = useState(null);
  const [selectedLevel1, setSelectedLevel1] = useState(null);
  const [description, setDescription] = useState("");

  const parentCategories = categories.filter((cat) => cat.parent === null);
  const childCategories =
    categories.find((cat) => cat._id === selectedLevel0)?.children || [];

  useEffect(() => {
    dispatch(getCategoryAdmin());
  }, [dispatch]);

  useEffect(() => {
    if (data && open) {
      const markdownDescription = turndownService.turndown(data.description);
      setDescription(markdownDescription);

      if (data.mainImage?.url) {
        setMainImageList([
          {
            uid: "-1",
            name: "mainImage",
            status: "done",
            url: data.mainImage.url,
            publicId: data.mainImage.publicId,
          },
        ]);
      }

      if (data.images?.length) {
        setImagesList(
          data.images.map((image, index) => ({
            uid: `-${index + 1}`,
            name: `image-${index}`,
            status: "done",
            url: image.url,
            publicId: image.publicId,
          }))
        );
      }

      if (data.categories?.length > 0) {
        const level0 = data.categories[0]?._id;
        const level1 = data.categories[1]?._id;
        setSelectedLevel0(level0);
        setSelectedLevel1(level1);
      }

      form.setFieldsValue({
        name: data.name,
        price: data.price,
        mainImage: data.mainImage,
        images: data.images,
        parentCategory: data.categories[0]?._id,
        childCategory: data.categories[1]?._id,
        categories: data.categories,
        totalQuantity: data.totalQuantity,
        description: data.description,
        tags: data.tags,
        variants: data.variants?.map((variant) => ({
          size: variant.size,
          price: variant.price,
          quantity: variant.quantity,
        })),
      });
    }
  }, [data, open, form]);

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
    } else if (mainImageList[0]?.url) {
      mainImageData = {
        url: mainImageList[0].url,
        publicId: mainImageList[0].publicId,
      };
    }

    const imagesData = await Promise.all(
      imagesList.map(async (file) => {
        if (file.originFileObj) {
          const result = await uploadFile(file.originFileObj);
          return {
            url: result.secure_url,
            publicId: result.public_id,
          };
        }
        return {
          url: file.url,
          publicId: file.publicId,
        };
      })
    );

    return {
      mainImage: mainImageData,
      images: imagesData,
    };
  };

  const handleCancel = () => {
    setOpen(false);
    setData(null);
    form.resetFields();
    setMainImageList([]);
    setImagesList([]);
    setSelectedLevel0(null);
    setSelectedLevel1(null);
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
        ...data,
        ...values,
        mainImage: uploadedImages.mainImage,
        images: uploadedImages.images,
        variants,
        totalQuantity,
      };

      delete finalPayload.parentCategory;
      delete finalPayload.childCategory;

      const res = await dispatch(updateProduct(finalPayload)).unwrap();
      if (res.success) {
        const deletePromises = [];

        if (
          uploadedImages.mainImage?.publicId &&
          data.mainImage?.publicId &&
          uploadedImages.mainImage.publicId !== data.mainImage.publicId
        ) {
          deletePromises.push(deleteFile(data.mainImage.publicId));
        }

        if (uploadedImages.images?.length > 0 && data.images?.length > 0) {
          const newPublicIds = uploadedImages.images.map((img) => img.publicId);
          const oldPublicIds = data.images.map((img) => img.publicId);

          const deletedImages = oldPublicIds.filter(
            (oldId) => !newPublicIds.includes(oldId)
          );

          deletedImages.forEach((publicId) => {
            if (publicId) {
              deletePromises.push(deleteFile(publicId));
            }
          });
        }

        if (deletePromises.length > 0) {
          await Promise.all(deletePromises);
        }

        message.success(res.message);
        dispatch(
          getProductAdmin({
            ...pagination,
            search: "",
          })
        );
        handleCancel();
        return;
      }
    } catch (error) {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const handleEditorChange = ({ html, text }) => {
    form.setFieldsValue({ description: html });
    setDescription(text);
  };

  return (
    <Modal
      title="Cập nhật sản phẩm"
      open={open}
      onCancel={handleCancel}
      width={width}
      footer={null}
    >
      <div className="mx-auto">
        <Card bordered={false} className="shadow-lg w-full">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleOnFinish}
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
                  onChange={handleParentCategoryChange}
                  allowClear
                >
                  {parentCategories.map((category) => (
                    <Select.Option key={category._id}>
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
                  onChange={handleChildCategoryChange}
                  disabled={!selectedLevel0}
                  allowClear
                >
                  {childCategories.map((category) => (
                    <Select.Option key={category._id}>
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
                <Select size="large" placeholder="Chọn tags" mode="multiple">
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
                          onClick={() => {
                            remove(name);
                            form.setFieldValue(
                              "totalQuantity",
                              data.totalQuantity
                            );
                          }}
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
            <MdEditor
              style={{ height: "500px" }}
              renderHTML={(text) => mdParser.render(text)}
              onChange={handleEditorChange}
              value={description}
            />
            <Form.Item className="hidden" name="description">
              <Input />
            </Form.Item>

            {/* Submit Button */}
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
                "Cập nhật sản phẩm"
              )}
            </button>
          </Form>
        </Card>
      </div>
    </Modal>
  );
};

export default ModalUpdateProduct;