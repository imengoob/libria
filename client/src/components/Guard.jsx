import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'

// Protège une page : il faut être connecté (et admin si admin=true)
function Guard({ children, admin = false }) {
  const { user, ready } = useSelector((s) => s.user);
  const loc = useLocation();
  if (!ready) return <div className="center-page"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
export default Guard
