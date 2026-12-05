import './App.css'
import MainContainer from './pages/MainContainer'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HomePage from './pages/HomePage'
import UserPage from './pages/UserPage'
import SharePage from './pages/SharePage';

import { AnimatePresence } from 'framer-motion';

import { BrowserRouter as Router, Routes, Route, useLocation  } from 'react-router-dom';
import { RequireAuth } from './components/auth/RequireAuth';
import { RequireUnAuth } from './components/auth/RequireUnAuth';
import { ApplicationProvider } from './components/context/ApplicationContext'
import { LanguageProvider } from './components/context/LanguageContext'
import { AppThemeWrapper } from './components/context/AppThemeWrapper'
import { NotificationProvider } from './components/context/NotificationContext'

function AnimatedRoutes() {
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
                <Routes location={location} key={location.pathname}>
                    <Route path="/" element={
                                <HomePage />
    } />
                    <Route path="/register" element={
                            <RequireUnAuth>
                                <RegisterPage />
                            </RequireUnAuth>} />
                    <Route path="/login" element={ 
                            <RequireUnAuth>
                                <LoginPage />
                            </RequireUnAuth>} />
                    <Route path="/editor" element={
                            <RequireAuth>
                                <MainContainer />
                            </RequireAuth> } />
                    <Route path='/share/:projectId' element={
                            <SharePage />
                    } />
                    <Route path='/user_profile' element={
                            <RequireAuth>
                                <UserPage />
                            </RequireAuth> } />
                </Routes>
        </AnimatePresence>
    );
}


function App() {
  return (
    <>
      <NotificationProvider>
        <LanguageProvider>
          <ApplicationProvider>
              <AppThemeWrapper>
                  <Router>
                      <AnimatedRoutes />
                  </Router>
              </AppThemeWrapper>
          </ApplicationProvider>
        </LanguageProvider>
      </NotificationProvider>
    </>
  )
}

export default App
