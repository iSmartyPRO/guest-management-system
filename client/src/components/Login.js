import React, { useState } from 'react'
import { Modal, Form, Input, Button, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { authAPI } from '../services/api'

const Login = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()

  const handleSubmit = async (values) => {
    setLoading(true)
    try {
      const response = await authAPI.login(values.username, values.password)
      if (response.data.success) {
        localStorage.setItem('user', JSON.stringify(response.data.user))
        message.success('Вход выполнен успешно')
        onSuccess(response.data.user)
      }
    } catch (error) {
      message.error('Неверное имя пользователя или пароль')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title="Авторизация"
      open={true}
      footer={null}
      closable={false}
      maskClosable={false}
    >
      <Form
        form={form}
        onFinish={handleSubmit}
        layout="vertical"
      >
        <Form.Item
          name="username"
          label="Имя пользователя"
          rules={[{ required: true, message: 'Введите имя пользователя' }]}
        >
          <Input 
            prefix={<UserOutlined />} 
            placeholder="Имя пользователя"
            size="large"
          />
        </Form.Item>
        <Form.Item
          name="password"
          label="Пароль"
          rules={[{ required: true, message: 'Введите пароль' }]}
        >
          <Input.Password 
            prefix={<LockOutlined />} 
            placeholder="Пароль"
            size="large"
          />
        </Form.Item>
        <Form.Item>
          <Button 
            type="primary" 
            htmlType="submit" 
            loading={loading}
            block
            size="large"
            style={{ background: '#1e3c72', borderColor: '#1e3c72' }}
          >
            Войти
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default Login

