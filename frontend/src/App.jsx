import { useState } from 'react';
import { useDarkMode } from './hooks/useDarkMode.js';
import ChatPage from './pages/ChatPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

export default function App() {
  const [dark, toggleDark] = useDarkMode();
  const [page, setPage] = useState('chat'); // 'chat' | 'admin'

  return (
    <>
      {page === 'chat' ? (
        <ChatPage
          dark={dark}
          onToggleDark={toggleDark}
          onOpenAdmin={() => setPage('admin')}
        />
      ) : (
        <AdminPage
          dark={dark}
          onBack={() => setPage('chat')}
        />
      )}
    </>
  );
}
