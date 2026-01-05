import React, { useContext } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Layout, ConfigProvider, theme } from 'antd'
import ruRU from 'antd/locale/ru_RU'
import { ThemeContext } from './contexts/ThemeContext'
import AppHeader from './components/AppHeader'
import GuestList from './pages/GuestList'
import Tables from './pages/Tables'
import Admin from './pages/Admin'
import './App.css'

const { Content } = Layout

function App() {
  const { isDarkMode } = useContext(ThemeContext)

  const themeConfig = {
    token: {
      colorPrimary: '#1e3c72',
    },
    algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
  }

  return (
    <ConfigProvider locale={ruRU} theme={themeConfig}>
      <Router>
        <Layout 
          data-theme={isDarkMode ? 'dark' : 'light'}
          style={{ minHeight: '100vh', background: isDarkMode ? '#141414' : '#f0f2f5' }}
        >
          <AppHeader />
          <Content style={{ padding: '24px', background: isDarkMode ? '#141414' : '#f0f2f5' }}>
            <Routes>
              <Route path="/" element={<GuestList />} />
              <Route path="/tables" element={<Tables />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Content>
        </Layout>
      </Router>
    </ConfigProvider>
  )
}

export default App

