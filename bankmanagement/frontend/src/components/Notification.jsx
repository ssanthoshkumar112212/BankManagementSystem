import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export default function Notification({ notification, onDismiss }) {
  if (!notification) return null;
  const Icon = icons[notification.type] || Info;

  return (
    <div className={`notification notification-${notification.type || "info"}`} role="status">
      <Icon size={19} aria-hidden="true" />
      <span>{notification.message}</span>
      <button className="icon-button notification-close" onClick={onDismiss} aria-label="Dismiss notification">
        <X size={17} />
      </button>
    </div>
  );
}
