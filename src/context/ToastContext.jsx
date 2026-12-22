import { createContext, useCallback, useContext, useState } from "react";

const ToastCtx = createContext(null);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const push = useCallback((type, text) => {
    const id = Date.now() + Math.random();
    setList((l) => [...l, { id, type, text }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 3500);
  }, []);
  const toast = { success: (t) => push("success", t), error: (t) => push("error", t) };
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="toasts">
        {list.map((t) => <div key={t.id} className={`toast ${t.type}`}>{t.text}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}
