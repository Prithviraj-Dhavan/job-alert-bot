import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-stack">
      {toasts.map((toast) => {
        let Icon = CheckCircle2;
        let iconColor = "var(--green)";
        if (toast.type === "error") { Icon = AlertCircle; iconColor = "var(--red)"; }
        else if (toast.type === "info") { Icon = Info; iconColor = "var(--teal)"; }

        return (
          <div key={toast.id} className={`toast-item ${toast.type || "success"}`}>
            <Icon size={17} color={iconColor} style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, wordBreak: "break-word", fontSize: 13, lineHeight: 1.5 }}>
              {toast.message}
            </div>
            {onDismiss && (
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                style={{
                  background: "transparent", border: "none",
                  color: "var(--text-muted)", cursor: "pointer",
                  display: "flex", alignItems: "center", flexShrink: 0,
                  padding: 2, borderRadius: 4,
                  transition: "color 0.15s ease"
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
