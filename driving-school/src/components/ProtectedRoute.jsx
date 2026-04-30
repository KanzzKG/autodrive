import { Navigate } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider.jsx";

export default function ProtectedRoute({ children }) {
  const auth = useAuth();
  if (auth.loading) return null;
  if (!auth.isAuthed) return <Navigate to="/" replace />;
  return children;
}

