import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AuthLayout from './layouts/AuthLayout'
import SiteLayout from './layouts/SiteLayout'
import ErrorLayout from './layouts/ErrorLayout'
import AuthListener from './components/AuthListener'
import InactivityWatcher from './components/InactivityWatcher'
import Contact from "./pages/Contact"
import CreatePost from './pages/CreatePost'
import EditProfile from './pages/EditProfile'
import Especiais from './pages/Especiais'
import Favorites from './pages/Favorites'
import Festivals from './pages/Festivals'
import Home from "./pages/Home"
import Login from "./pages/Login"
import NotFound from "./pages/NotFound"
import Post from './pages/Post'
import Posts from './pages/Posts'
import Register from "./pages/Register"
import Profile from './pages/Profile'
import Moderator from './pages/Moderator'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import { ThemeProvider, initThemeMode } from "flowbite-react";
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';

initThemeMode();

// Intercepta respostas 401 de qualquer fetch e dispara logout automático
const originalFetch = window.fetch;
window.fetch = async (input, init) => {
  const response = await originalFetch(input, init);
  if (response.status === 401) {
    window.dispatchEvent(new Event("auth-expired"));
  }
  return response;
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nextProvider i18n={i18n}>
          <BrowserRouter>
            <AuthListener />
            <InactivityWatcher />
            <Routes>
              <Route element={<SiteLayout />}>
                <Route index element={<Home />} />
                <Route path="/contato" element={<Contact />} />
                <Route path="/perfil" element={<Profile />} />
                <Route path="/perfil/:id" element={<Profile />} />
                <Route path="/criar" element={<CreatePost />} />
                <Route path="/editar-perfil" element={<EditProfile />} />
                <Route path="/favoritos" element={<Favorites />} />
                <Route path="/festivais" element={<Festivals />} />
                <Route path="/posts" element={<Posts />} />
                <Route path="/posts/:id" element={<Post />} />
                <Route path="/especiais-de-caragua" element={<Especiais />} />
                <Route path="/moderador" element={<Moderator />} />
              </Route>

              <Route element={<AuthLayout />}>
                <Route path="/cadastro" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route path="/esqueci-minha-senha" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
              </Route>

              <Route element={<ErrorLayout />}>
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </I18nextProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
)