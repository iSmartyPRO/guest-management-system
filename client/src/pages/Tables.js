import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Badge, Empty, Spin } from 'antd'
import { SafetyOutlined, UserOutlined } from '@ant-design/icons'
import { tablesAPI } from '../services/api'
import './Tables.css'

const Tables = () => {
  const [tables, setTables] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchTables = async () => {
    setLoading(true)
    try {
      const response = await tablesAPI.getAll()
      setTables(response.data)
    } catch (error) {
      console.error('Error fetching tables:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTables()
    // Initialize tables if they don't exist
    tablesAPI.init().catch(() => {
      // Tables already exist, ignore error
    })
  }, [])

  const totalGuests = tables.reduce((sum, table) => sum + table.guestCount, 0)
  const occupiedTables = tables.filter(t => t.guestCount > 0).length

  return (
    <div className="tables-container">
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Всего столов"
              value={tables.length}
              prefix={<SafetyOutlined />}
              valueStyle={{ color: '#1e3c72' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Занятых столов"
              value={occupiedTables}
              prefix={<SafetyOutlined />}
              valueStyle={{ color: '#4a7c2a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Всего гостей"
              value={totalGuests}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#8b6f9e' }}
            />
          </Card>
        </Col>
      </Row>
      <Card 
        title="Распределение по столам"
        headStyle={{ background: '#1e3c72', color: '#fff', border: 'none' }}
      >
        <Spin spinning={loading}>
          <Row gutter={[16, 16]}>
            {tables.map((table) => (
              <Col xs={24} sm={12} md={8} lg={6} key={table.number}>
                <Card 
                  className="table-card"
                  hoverable
                  title={
                    <div className="table-card-title">
                      <span>Стол {table.number}</span>
                      <Badge 
                        count={`${table.guestCount}/${table.capacity || 12}`}
                        showZero
                        style={{ 
                          backgroundColor: table.guestCount > 0 ? '#4a7c2a' : '#d9d9d9',
                          minWidth: '50px',
                          textAlign: 'center'
                        }}
                      />
                    </div>
                  }
                  headStyle={{ 
                    background: '#1e3c72', 
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px 8px 0 0'
                  }}
                >
                  {table.description && (
                    <div className="table-description">
                      {table.description}
                    </div>
                  )}
                  {table.guests && table.guests.length > 0 ? (
                    <div className="table-guests-list">
                      {table.guests.map((guest, index) => (
                        <div key={guest._id || index} className="table-guest-item">
                          <span className="guest-number">{index + 1}.</span>
                          <div className="guest-info">
                            <div className="guest-name">{guest.fullName}</div>
                            {guest.place && (
                              <div className="guest-place">{guest.place}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Empty 
                      description="Нет гостей" 
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      style={{ margin: '20px 0' }}
                    />
                  )}
                </Card>
              </Col>
            ))}
          </Row>
        </Spin>
      </Card>
    </div>
  )
}

export default Tables

