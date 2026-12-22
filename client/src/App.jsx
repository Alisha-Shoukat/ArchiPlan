import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import NotFound from './pages/NotFound';
const Private = ({ children }) => (localStorage.getItem('token') ? children : <Navigate to="/login" replace />);
export default function App() {
  return (<Routes>
    <Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} />
    <Route path="/" element={<Private><Dashboard /></Private>} />
    <Route path="/editor/:id" element={<Private><Editor /></Private>} />
    <Route path="*" element={<NotFound />} />
  </Routes>);
}
