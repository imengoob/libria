import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { removeToast } from '../redux/uiSlice'
import { FiCheckCircle, FiAlertCircle, FiInfo } from 'react-icons/fi'

function Toast({ t }) {
  const dispatch = useDispatch();
  useEffect(() => { const id = setTimeout(() => dispatch(removeToast(t.id)), 3200); return () => clearTimeout(id); }, [t.id, dispatch]);
  const Icon = t.type === "error" ? FiAlertCircle : t.type === "info" ? FiInfo : FiCheckCircle;
  return <div className={`toast-item ${t.type}`} onClick={() => dispatch(removeToast(t.id))}><Icon /> {t.text}</div>
}
function Toasts() {
  const toasts = useSelector((s) => s.ui.toasts);
  return <div className="toasts">{toasts.map((t) => <Toast key={t.id} t={t} />)}</div>
}
export default Toasts
