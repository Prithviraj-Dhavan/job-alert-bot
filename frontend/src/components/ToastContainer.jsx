import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-stack">
      {toasts.map((toast) => {
        let Icon = CheckCircle2;
        let iconColor = "var(--emerald)";
        if (toast.type === "error") {
          Icon = AlertCircle;
          iconColor = "var(--rose)";
        } else if (toast.type === "info") {
          Icon = Info;
          iconColor = "var(--cyan)";
        }

        return (
          <div key={toast.id} className={`toast-item ${toast.type || "success"}`}>
            <Icon size={18} color={iconColor} style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, wordBreak: "break-word" }}>
              {toast.message}
            </div>
            {onDismiss && (
              <button 
                type="button" 
                onClick={() => onDismiss(toast.id)}
                style={{ 
                  background: "transparent", 
                  border: "none", 
                  color: "var(--text-muted)", 
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center"
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
