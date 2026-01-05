import React, { useContext, useState, useEffect } from 'react'
import { Layout, Menu, Switch, Drawer, Button } from 'antd'
import { UserOutlined, SafetyOutlined, SettingOutlined, SunOutlined, MoonOutlined, MenuOutlined } from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { ThemeContext } from '../contexts/ThemeContext'

const { Header } = Layout

const AppHeader = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { isDarkMode, toggleTheme } = useContext(ThemeContext)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const menuItems = [
    {
      key: '/',
      icon: <UserOutlined />,
      label: 'Список гостей'
    },
    {
      key: '/tables',
      icon: <SafetyOutlined />,
      label: 'Столы'
    },
    {
      key: '/admin',
      icon: <SettingOutlined />,
      label: 'Админка'
    }
  ]

  const handleMenuClick = ({ key }) => {
    navigate(key)
    setMobileMenuOpen(false)
  }

  return (
    <Header style={{ background: '#1e3c72', padding: '0 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
        <div style={{ fontSize: isMobile ? '16px' : '20px', fontWeight: 'bold', color: '#fff', marginRight: isMobile ? '12px' : '24px' }}>
          {isMobile ? 'Гости' : 'Список гостей на 09.01.2026'}
        </div>
        {!isMobile && (
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
            style={{ lineHeight: '64px', background: '#1e3c72', color: '#fff', flex: 1, border: 'none' }}
            theme="dark"
          />
        )}
      </div>
      {isMobile ? (
        <>
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={() => setMobileMenuOpen(true)}
            style={{ color: '#fff', fontSize: '20px', padding: '0 12px' }}
          />
          <Drawer
            title="Меню"
            placement="right"
            onClose={() => setMobileMenuOpen(false)}
            open={mobileMenuOpen}
            bodyStyle={{ padding: 0, display: 'flex', flexDirection: 'column', height: '100%' }}
          >
            <Menu
              mode="vertical"
              selectedKeys={[location.pathname]}
              items={menuItems}
              onClick={handleMenuClick}
              style={{ border: 'none', flex: 1 }}
            />
            <div style={{ 
              padding: '16px', 
              borderTop: '1px solid rgba(0, 0, 0, 0.06)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {isDarkMode ? <MoonOutlined /> : <SunOutlined />}
                <span>{isDarkMode ? 'Тёмная тема' : 'Светлая тема'}</span>
              </div>
              <Switch
                checked={isDarkMode}
                onChange={toggleTheme}
                checkedChildren={<MoonOutlined />}
                unCheckedChildren={<SunOutlined />}
              />
            </div>
          </Drawer>
        </>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff' }}>
          <SunOutlined style={{ fontSize: '16px' }} />
          <Switch
            checked={isDarkMode}
            onChange={toggleTheme}
            checkedChildren={<MoonOutlined />}
            unCheckedChildren={<SunOutlined />}
          />
          <MoonOutlined style={{ fontSize: '16px' }} />
        </div>
      )}
    </Header>
  )
}

export default AppHeader

