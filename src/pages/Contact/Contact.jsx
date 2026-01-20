import { Breadcrumb, Card, Form, Input, message } from "antd";
import React from "react";
import { IoIosSend } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { createContact } from "../../redux/contact/contact.thunk";

const Contact = () => {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const { address } = useSelector((state) => state.setting);

  const handleSubmitContact = async (values) => {
    const res = await dispatch(createContact(values)).unwrap();
    if (res.success) {
      message.success(res.message);
      form.resetFields();
    }
  };
  return (
    <>
      <Breadcrumb
        className="py-2"
        items={[{ title: "Trang chủ" }, { title: "Liên hệ" }]}
      />
      <Card className="shadow-md hover:shadow-lg transition-shadow duration-300">
        <div className="flex gap-4 items-center w-full flex-wrap">
          <Form
            className="w-full lg:flex-1"
            form={form}
            onFinish={handleSubmitContact}
            layout="vertical"
          >
            <div className="font-medium text-lg uppercase">
              Thông tin liên hệ
            </div>
            {address && (
              <div
                dangerouslySetInnerHTML={{ __html: address }}
                className="prose max-w-none py-4 space-y-2"
              />
            )}
            <Form.Item
              label="Họ và tên"
              name="name"
              rules={[
                {
                  required: true,
                  message: "Vui lòng điền họ và tên",
                },
              ]}
            >
              <Input
                size="large"
                placeholder="Họ và tên"
                className="bg-slate-50"
              />
            </Form.Item>
            <Form.Item
              label="Email"
              name="email"
              rules={[
                {
                  required: true,
                  message: "Vui lòng điền email",
                },
                {
                  type: "email",
                  message: "Vui lòng điền đúng định dạng email",
                },
              ]}
            >
              <Input size="large" placeholder="Email" className="bg-slate-50" />
            </Form.Item>
            <Form.Item
              label="Nội dung"
              name="message"
              rules={[
                {
                  required: true,
                  message: "Vui lòng điền nội dung",
                },
              ]}
            >
              <Input.TextArea
                rows={4}
                placeholder="Nội dung"
                className="bg-slate-50"
              />
            </Form.Item>
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-5 py-3 rounded-full text-base font-semibold flex items-center justify-center transition-transform duration-300 hover:scale-105 shadow-lg"
            >
              <IoIosSend className="mr-2 text-2xl" /> Gửi ngay
            </button>
          </Form>
          <div className="w-full lg:flex-1 h-[450px] rounded-md">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d6818.542949303682!2d105.81832!3d21.012842!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ab7d2489329b%3A0xe2ebea1eaf52f59e!2zMzMgUC5Zw6puIEzDo25nLCBUcnVuZyBMaeG7h3QsIMSQ4buRbmcgxJBhLCBIw6AgTuG7mWksIFZp4buHdCBOYW0!5e1!3m2!1svi!2sus!4v1730811550556!5m2!1svi!2sus"
              width="100%"
              height="100%"
              style={{
                border: 0,
              }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>
      </Card>
    </>
  );
};

export default Contact;
