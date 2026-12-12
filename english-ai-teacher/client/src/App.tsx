import { Navigate, Route, Routes } from 'react-router-dom';
import type { ReactNode } from 'react';
import Layout from './components/Layout';
import { useAuth } from './lib/auth';
import AuthPage from './pages/Auth';
import Dashboard from './pages/Dashboard';
import VoiceTeacher from './pages/VoiceTeacher';
import Pronunciation from './pages/Pronunciation';
import Lessons from './pages/Lessons';
import LessonDetail from './pages/LessonDetail';
import Homework from './pages/Homework';
import Chat from './pages/Chat';
import Progress from './pages/Progress';
import Challenges from './pages/Challenges';
import Settings from './pages/Settings';
import ApiTest from './pages/ApiTest';

function Splash() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <div className="flex h-16 w-16 animate-floaty items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand2 text-3xl shadow-glow">🎓</div>
      <div className="text-sm font-semibold text-muted">ENGLISH AI TEACHER</div>
      <div className="h-1 w-40 overflow-hidden rounded-full bg-line/10">
        <div className="h-full w-1/2 animate-shimmer rounded-full bg-gradient-to-r from-brand to-brand2" />
      </div>
    </div>
  );
}

function Protected({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

export default function App() {
  const { user, loading } = useAuth();

  return (
    <Routes>
      <Route path="/auth" element={loading ? <Splash /> : user ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/voice" element={<VoiceTeacher />} />
        <Route path="/pronunciation" element={<Pronunciation />} />
        <Route path="/lessons" element={<Lessons />} />
        <Route path="/lessons/:id" element={<LessonDetail />} />
        <Route path="/homework" element={<Homework />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/challenges" element={<Challenges />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/api-test" element={<ApiTest />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
