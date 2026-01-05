import React, { useState, useEffect, useRef } from 'react'
import { Card, Input, Row, Col, Empty, Spin, Avatar, Tag } from 'antd'
import { SearchOutlined, UserOutlined } from '@ant-design/icons'
import { guestsAPI, tablesAPI } from '../services/api'
import './GuestList.css'

const { Search } = Input

const GuestList = () => {
  const [guests, setGuests] = useState([])
  const [tables, setTables] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchText, setSearchText] = useState('')
  const debounceTimer = useRef(null)

  const fetchGuests = async (search = '') => {
    setLoading(true)
    try {
      const response = await guestsAPI.getAll(search)
      setGuests(response.data)
    } catch (error) {
      console.error('Error fetching guests:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTables = async () => {
    try {
      const response = await tablesAPI.getAll()
      setTables(response.data)
    } catch (error) {
      console.error('Error fetching tables:', error)
    }
  }

  useEffect(() => {
    fetchGuests()
    fetchTables()
  }, [])

  const getTableDescription = (tableNumber) => {
    const table = tables.find(t => t.number === tableNumber)
    return table?.description || ''
  }

  const handleSearch = (value) => {
    setSearchText(value)
    fetchGuests(value)
  }

  const handleChange = (e) => {
    const value = e.target.value
    setSearchText(value)

    // Очистка предыдущего таймера
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
    }

    // Если поле пустое - сразу показываем все
    if (!value || value.trim() === '') {
      fetchGuests('')
      return
    }

    // Автоматический поиск с задержкой при любом вводе текста
    debounceTimer.current = setTimeout(() => {
      fetchGuests(value)
    }, 300) // Задержка 300ms для debounce
  }

  // Очистка таймера при размонтировании
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current)
      }
    }
  }, [])

  return (
    <div className="guest-list-container">
      <Card 
        title="Список гостей" 
        style={{ marginBottom: 24 }}
        headStyle={{ background: '#1e3c72', color: '#fff', border: 'none' }}
      >
        <Search
          placeholder="Поиск по ФИО или месту"
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          value={searchText}
          onSearch={handleSearch}
          onChange={handleChange}
          style={{ marginBottom: 24 }}
        />
      </Card>

      <Spin spinning={loading}>
        {guests.length === 0 ? (
          <Empty description="Нет гостей" />
        ) : (
          <Row gutter={[16, 16]}>
            {guests.map((guest) => (
              <Col xs={24} sm={12} md={8} lg={6} key={guest._id}>
                <Card 
                  className="guest-card"
                  hoverable
                  title={guest.fullName}
                  headStyle={{ 
                    background: '#1e3c72', 
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px 8px 0 0'
                  }}
                  style={{ 
                    border: '1px solid #e8e8e8',
                    borderRadius: '8px',
                    overflow: 'hidden'
                  }}
                >
                  <div className="guest-content">
                    <Avatar 
                      size={64} 
                      icon={<UserOutlined />}
                      className="guest-avatar"
                    />
                    <Tag className="guest-table-number" color="#1e3c72">
                      Стол {guest.tableNumber}
                    </Tag>
                    {getTableDescription(guest.tableNumber) && (
                      <div className="guest-table-description">
                        {getTableDescription(guest.tableNumber)}
                      </div>
                    )}
                    <div className="guest-details">
                      {guest.place && (
                        <div className="guest-detail-item">
                          <span className="guest-label">Место:</span>
                          <span className="guest-value">{guest.place}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>
    </div>
  )
}

export default GuestList

