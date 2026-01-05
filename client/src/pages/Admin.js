import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Modal, Form, Input, InputNumber, Space, message, Popconfirm, Tabs, Select, Upload } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, LogoutOutlined, UploadOutlined, SearchOutlined } from '@ant-design/icons'
import { guestsAPI, usersAPI, tablesAPI } from '../services/api'
import Login from '../components/Login'

const { Search } = Input

const Admin = () => {
  const [user, setUser] = useState(null)
  const [guests, setGuests] = useState([])
  const [users, setUsers] = useState([])
  const [tables, setTables] = useState([])
  const [loading, setLoading] = useState(false)
  const [guestSearchText, setGuestSearchText] = useState('')
  const [guestModalVisible, setGuestModalVisible] = useState(false)
  const [userModalVisible, setUserModalVisible] = useState(false)
  const [tableModalVisible, setTableModalVisible] = useState(false)
  const [editingGuest, setEditingGuest] = useState(null)
  const [editingUser, setEditingUser] = useState(null)
  const [editingTable, setEditingTable] = useState(null)
  const [guestForm] = Form.useForm()
  const [userForm] = Form.useForm()
  const [tableForm] = Form.useForm()

  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  const fetchGuests = async () => {
    setLoading(true)
    try {
      const response = await guestsAPI.getAll()
      setGuests(response.data)
    } catch (error) {
      console.error('Error fetching guests:', error)
      message.error('Ошибка при загрузке данных')
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const response = await usersAPI.getAll()
      setUsers(response.data)
    } catch (error) {
      console.error('Error fetching users:', error)
      message.error('Ошибка при загрузке пользователей')
    } finally {
      setLoading(false)
    }
  }

  const fetchTables = async () => {
    setLoading(true)
    try {
      const response = await tablesAPI.getAll()
      setTables(response.data)
    } catch (error) {
      console.error('Error fetching tables:', error)
      message.error('Ошибка при загрузке столов')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchGuests()
      fetchUsers()
      fetchTables()
    }
  }, [user])

  const handleLoginSuccess = (userData) => {
    setUser(userData)
  }

  const handleLogout = () => {
    localStorage.removeItem('user')
    setUser(null)
    message.success('Выход выполнен')
  }

  // Guest handlers
  const handleAddGuest = () => {
    setEditingGuest(null)
    guestForm.resetFields()
    setGuestModalVisible(true)
  }

  const handleEditGuest = (record) => {
    setEditingGuest(record)
    guestForm.setFieldsValue({
      tableNumber: record.tableNumber,
      fullName: record.fullName,
      place: record.place || ''
    })
    setGuestModalVisible(true)
  }

  const handleDeleteGuest = async (id) => {
    try {
      await guestsAPI.delete(id)
      message.success('Гость удалён')
      fetchGuests()
    } catch (error) {
      message.error('Ошибка при удалении')
    }
  }

  const handleImport = async (file) => {
    try {
      const response = await guestsAPI.import(file)
      if (response.data.success) {
        message.success(`Импортировано гостей: ${response.data.imported}`)
        if (response.data.errors && response.data.errors.length > 0) {
          message.warning(`Ошибки при импорте: ${response.data.errors.length}`)
          console.log('Import errors:', response.data.errors)
        }
        fetchGuests()
      }
    } catch (error) {
      message.error(error.response?.data?.error || 'Ошибка при импорте')
    }
    return false // Prevent default upload behavior
  }

  const handleGuestSubmit = async () => {
    try {
      const values = await guestForm.validateFields()
      if (editingGuest) {
        await guestsAPI.update(editingGuest._id, values)
        message.success('Гость обновлён')
      } else {
        await guestsAPI.create(values)
        message.success('Гость добавлен')
      }
      setGuestModalVisible(false)
      guestForm.resetFields()
      fetchGuests()
    } catch (error) {
      if (error.errorFields) {
        return
      }
      message.error('Ошибка при сохранении')
    }
  }

  // User handlers
  const handleAddUser = () => {
    setEditingUser(null)
    userForm.resetFields()
    setUserModalVisible(true)
  }

  const handleEditUser = (record) => {
    setEditingUser(record)
    userForm.setFieldsValue({
      username: record.username,
      role: record.role
    })
    setUserModalVisible(true)
  }

  const handleDeleteUser = async (id) => {
    try {
      await usersAPI.delete(id)
      message.success('Пользователь удалён')
      fetchUsers()
    } catch (error) {
      message.error('Ошибка при удалении')
    }
  }

  const handleUserSubmit = async () => {
    try {
      const values = await userForm.validateFields()
      if (editingUser) {
        // Don't send password if it's empty (user doesn't want to change it)
        if (!values.password || values.password.trim() === '') {
          delete values.password
        }
        await usersAPI.update(editingUser._id, values)
        message.success('Пользователь обновлён')
      } else {
        await usersAPI.create(values)
        message.success('Пользователь добавлен')
      }
      setUserModalVisible(false)
      userForm.resetFields()
      fetchUsers()
    } catch (error) {
      if (error.errorFields) {
        return
      }
      message.error('Ошибка при сохранении')
    }
  }

  // Table handlers
  const handleAddTable = () => {
    setEditingTable(null)
    tableForm.resetFields()
    setTableModalVisible(true)
  }

  const handleEditTable = (record) => {
    setEditingTable(record)
    tableForm.setFieldsValue({
      number: record.number,
      capacity: record.capacity,
      status: record.status,
      description: record.description || ''
    })
    setTableModalVisible(true)
  }

  const handleDeleteTable = async (id) => {
    try {
      await tablesAPI.delete(id)
      message.success('Стол удалён')
      fetchTables()
    } catch (error) {
      message.error('Ошибка при удалении')
    }
  }

  const handleTableSubmit = async () => {
    try {
      const values = await tableForm.validateFields()
      if (editingTable) {
        await tablesAPI.update(editingTable._id, values)
        message.success('Стол обновлён')
      } else {
        await tablesAPI.create(values)
        message.success('Стол добавлен')
      }
      setTableModalVisible(false)
      tableForm.resetFields()
      fetchTables()
    } catch (error) {
      if (error.errorFields) {
        return
      }
      message.error('Ошибка при сохранении')
    }
  }

  // Filter guests based on search text
  const filteredGuests = guests.filter(guest => {
    if (!guestSearchText) return true
    const searchLower = guestSearchText.toLowerCase()
    return (
      guest.fullName?.toLowerCase().includes(searchLower) ||
      guest.place?.toLowerCase().includes(searchLower) ||
      String(guest.tableNumber).includes(searchLower)
    )
  })

  const guestColumns = [
    {
      title: 'Номер стола',
      dataIndex: 'tableNumber',
      key: 'tableNumber',
      width: 120,
      sorter: (a, b) => a.tableNumber - b.tableNumber
    },
    {
      title: 'ФИО',
      dataIndex: 'fullName',
      key: 'fullName',
      sorter: (a, b) => a.fullName.localeCompare(b.fullName)
    },
    {
      title: 'Место',
      dataIndex: 'place',
      key: 'place',
      render: (place) => place || '-'
    },
    {
      title: 'Действия',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEditGuest(record)}
            style={{ background: '#1e3c72', borderColor: '#1e3c72' }}
            title="Редактировать"
          />
          <Popconfirm
            title="Удалить гостя?"
            onConfirm={() => handleDeleteGuest(record._id)}
            okText="Да"
            cancelText="Нет"
          >
            <Button
              type="primary"
              danger
              icon={<DeleteOutlined />}
              size="small"
              title="Удалить"
            />
          </Popconfirm>
        </Space>
      )
    }
  ]

  const userColumns = [
    {
      title: 'Имя пользователя',
      dataIndex: 'username',
      key: 'username',
      sorter: (a, b) => a.username.localeCompare(b.username)
    },
    {
      title: 'Роль',
      dataIndex: 'role',
      key: 'role',
      render: (role) => role === 'admin' ? 'Администратор' : 'Пользователь'
    },
    {
      title: 'Действия',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEditUser(record)}
            style={{ background: '#1e3c72', borderColor: '#1e3c72' }}
            title="Редактировать"
          />
          <Popconfirm
            title="Удалить пользователя?"
            onConfirm={() => handleDeleteUser(record._id)}
            okText="Да"
            cancelText="Нет"
          >
            <Button
              type="primary"
              danger
              icon={<DeleteOutlined />}
              size="small"
              title="Удалить"
            />
          </Popconfirm>
        </Space>
      )
    }
  ]

  const tableColumns = [
    {
      title: 'Номер',
      dataIndex: 'number',
      key: 'number',
      width: 100,
      sorter: (a, b) => a.number - b.number
    },
    {
      title: 'Описание',
      dataIndex: 'description',
      key: 'description',
      render: (description) => description || '-'
    },
    {
      title: 'Вместимость',
      dataIndex: 'capacity',
      key: 'capacity',
      width: 120
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => {
        const statusMap = {
          available: 'Доступен',
          occupied: 'Занят',
          reserved: 'Зарезервирован'
        }
        return statusMap[status] || status
      }
    },
    {
      title: 'Действия',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEditTable(record)}
            style={{ background: '#1e3c72', borderColor: '#1e3c72' }}
            title="Редактировать"
          />
          <Popconfirm
            title="Удалить стол?"
            onConfirm={() => handleDeleteTable(record._id)}
            okText="Да"
            cancelText="Нет"
          >
            <Button
              type="primary"
              danger
              icon={<DeleteOutlined />}
              size="small"
              title="Удалить"
            />
          </Popconfirm>
        </Space>
      )
    }
  ]

  if (!user) {
    return <Login onSuccess={handleLoginSuccess} />
  }

  return (
    <div>
      <Card
        title="Админка"
        extra={
          <Button 
            icon={<LogoutOutlined />} 
            onClick={handleLogout}
            danger
          >
            Выйти
          </Button>
        }
        headStyle={{ background: '#1e3c72', color: '#fff', border: 'none' }}
      >
        <Tabs 
          defaultActiveKey="guests"
          items={[
            {
              key: 'guests',
              label: 'Гости',
              children: (
                <>
                  <div style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
                    <Button 
                      type="primary" 
                      icon={<PlusOutlined />} 
                      onClick={handleAddGuest}
                      style={{ background: '#1e3c72', borderColor: '#1e3c72' }}
                    >
                      Добавить гостя
                    </Button>
                    <Upload
                      accept=".xlsx,.xls"
                      beforeUpload={handleImport}
                      showUploadList={false}
                    >
                      <Button 
                        icon={<UploadOutlined />}
                        style={{ background: '#4a7c2a', borderColor: '#4a7c2a', color: '#fff' }}
                      >
                        Импорт из Excel
                      </Button>
                    </Upload>
                  </div>
                  <div style={{ marginBottom: 16, padding: '12px', background: '#f5f5f5', borderRadius: '4px', fontSize: '13px' }}>
                    <strong>Формат Excel файла:</strong> Колонки: "Стол", "Место", "ФИО"
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <Search
                      placeholder="Поиск по ФИО, месту или номеру стола"
                      allowClear
                      enterButton={<SearchOutlined />}
                      size="large"
                      value={guestSearchText}
                      onChange={(e) => setGuestSearchText(e.target.value)}
                      onSearch={(value) => setGuestSearchText(value)}
                    />
                  </div>
                  <Table
                    columns={guestColumns}
                    dataSource={filteredGuests}
                    loading={loading}
                    rowKey="_id"
                    pagination={{
                      pageSize: 20,
                      showSizeChanger: true,
                      showTotal: (total) => `Найдено: ${total} из ${guests.length}`
                    }}
                  />
                </>
              )
            },
            {
              key: 'tables',
              label: 'Столы',
              children: (
                <>
                  <div style={{ marginBottom: 16 }}>
                    <Button 
                      type="primary" 
                      icon={<PlusOutlined />} 
                      onClick={handleAddTable}
                      style={{ background: '#1e3c72', borderColor: '#1e3c72' }}
                    >
                      Добавить стол
                    </Button>
                  </div>
                  <Table
                    columns={tableColumns}
                    dataSource={tables}
                    loading={loading}
                    rowKey="_id"
                    pagination={{
                      pageSize: 20,
                      showSizeChanger: true,
                      showTotal: (total) => `Всего: ${total}`
                    }}
                  />
                </>
              )
            },
            {
              key: 'users',
              label: 'Пользователи',
              children: (
                <>
                  <div style={{ marginBottom: 16 }}>
                    <Button 
                      type="primary" 
                      icon={<PlusOutlined />} 
                      onClick={handleAddUser}
                      style={{ background: '#1e3c72', borderColor: '#1e3c72' }}
                    >
                      Добавить пользователя
                    </Button>
                  </div>
                  <Table
                    columns={userColumns}
                    dataSource={users}
                    loading={loading}
                    rowKey="_id"
                    pagination={{
                      pageSize: 20,
                      showSizeChanger: true,
                      showTotal: (total) => `Всего: ${total}`
                    }}
                  />
                </>
              )
            }
          ]}
        />
      </Card>

      {/* Guest Modal */}
      <Modal
        title={editingGuest ? 'Редактировать гостя' : 'Добавить гостя'}
        open={guestModalVisible}
        onOk={handleGuestSubmit}
        onCancel={() => {
          setGuestModalVisible(false)
          guestForm.resetFields()
          setEditingGuest(null)
        }}
        okText="Сохранить"
        cancelText="Отмена"
        okButtonProps={{ style: { background: '#1e3c72', borderColor: '#1e3c72' } }}
      >
        <Form
          form={guestForm}
          layout="vertical"
          initialValues={{
            tableNumber: undefined,
            fullName: '',
            place: ''
          }}
        >
          <Form.Item
            name="tableNumber"
            label="Номер стола"
            rules={[
              { required: true, message: 'Выберите номер стола' }
            ]}
          >
            <Select
              placeholder="Выберите стол"
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            >
              {tables
                .sort((a, b) => a.number - b.number)
                .map((table) => (
                  <Select.Option 
                    key={table.number} 
                    value={table.number}
                    label={`Стол ${table.number}${table.description ? ` - ${table.description}` : ''}`}
                  >
                    <div>
                      <div style={{ fontWeight: 500 }}>Стол {table.number}</div>
                      {table.description && (
                        <div style={{ fontSize: '12px', color: '#999', marginTop: '2px' }}>
                          {table.description}
                        </div>
                      )}
                    </div>
                  </Select.Option>
                ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="fullName"
            label="ФИО"
            rules={[{ required: true, message: 'Введите ФИО' }]}
          >
            <Input placeholder="Фамилия Имя Отчество" />
          </Form.Item>
          <Form.Item
            name="place"
            label="Место (опционально)"
          >
            <Input placeholder="Место" />
          </Form.Item>
        </Form>
      </Modal>

      {/* User Modal */}
      <Modal
        title={editingUser ? 'Редактировать пользователя' : 'Добавить пользователя'}
        open={userModalVisible}
        onOk={handleUserSubmit}
        onCancel={() => {
          setUserModalVisible(false)
          userForm.resetFields()
          setEditingUser(null)
        }}
        okText="Сохранить"
        cancelText="Отмена"
        okButtonProps={{ style: { background: '#1e3c72', borderColor: '#1e3c72' } }}
      >
        <Form
          form={userForm}
          layout="vertical"
          initialValues={{
            username: '',
            password: '',
            role: 'user'
          }}
        >
          <Form.Item
            name="username"
            label="Имя пользователя"
            rules={[{ required: true, message: 'Введите имя пользователя' }]}
          >
            <Input placeholder="Имя пользователя" />
          </Form.Item>
          <Form.Item
            name="password"
            label={editingUser ? "Пароль (оставьте пустым, чтобы не менять)" : "Пароль"}
            rules={!editingUser ? [{ required: true, message: 'Введите пароль' }] : []}
          >
            <Input.Password placeholder={editingUser ? "Новый пароль" : "Пароль"} />
          </Form.Item>
          <Form.Item
            name="role"
            label="Роль"
            rules={[{ required: true, message: 'Выберите роль' }]}
          >
            <Select>
              <Select.Option value="admin">Администратор</Select.Option>
              <Select.Option value="user">Пользователь</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Table Modal */}
      <Modal
        title={editingTable ? 'Редактировать стол' : 'Добавить стол'}
        open={tableModalVisible}
        onOk={handleTableSubmit}
        onCancel={() => {
          setTableModalVisible(false)
          tableForm.resetFields()
          setEditingTable(null)
        }}
        okText="Сохранить"
        cancelText="Отмена"
        okButtonProps={{ style: { background: '#1e3c72', borderColor: '#1e3c72' } }}
      >
        <Form
          form={tableForm}
          layout="vertical"
          initialValues={{
            number: undefined,
            capacity: 12,
            status: 'available',
            description: ''
          }}
        >
          <Form.Item
            name="number"
            label="Номер стола"
            rules={[
              { required: true, message: 'Введите номер стола' },
              { type: 'number', min: 1, max: 30, message: 'Номер стола должен быть от 1 до 30' }
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="От 1 до 30"
              min={1}
              max={30}
            />
          </Form.Item>
          <Form.Item
            name="description"
            label="Описание (опционально)"
          >
            <Input 
              placeholder="Описание стола" 
              maxLength={200}
            />
          </Form.Item>
          <Form.Item
            name="capacity"
            label="Вместимость"
            rules={[{ required: true, message: 'Введите вместимость' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Вместимость"
              min={1}
            />
          </Form.Item>
          <Form.Item
            name="status"
            label="Статус"
            rules={[{ required: true, message: 'Выберите статус' }]}
          >
            <Select>
              <Select.Option value="available">Доступен</Select.Option>
              <Select.Option value="occupied">Занят</Select.Option>
              <Select.Option value="reserved">Зарезервирован</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Admin
