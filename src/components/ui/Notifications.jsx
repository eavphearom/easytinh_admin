import toast, { Toaster, resolveValue } from "react-hot-toast";
import { Check, CircleAlert, Info, LoaderCircle, X } from "lucide-react";

const types = {
  success: { title: "Success", footer: "You're all set.", icon: Check },
  error: { title: "Something went wrong", footer: "Review the message and try again.", icon: CircleAlert },
  loading: { title: "Working on it", footer: "Please wait a moment.", icon: LoaderCircle },
  blank: { title: "Notification", footer: "Easy Tinh Admin", icon: Info },
};
export default function Notifications() {
  return <Toaster position="top-right" gutter={12} containerStyle={{ zIndex: 10000 }}
    toastOptions={{ duration: 4500, error: { duration: 6000 } }}>
    {notification => {
      if (notification.type === "custom") return resolveValue(notification.message, notification);
      const { title, footer, icon: Icon } = types[notification.type] || types.blank;
      const duration = notification.duration ?? (notification.type === "error" ? 6000 : 4500);
      return <div {...notification.ariaProps} className={`admin-notice admin-notice--${notification.type} ${notification.visible ? "admin-notice-enter" : "admin-notice-exit"}`}>
        <div className="admin-notice-main">
          <div className="admin-notice-symbol"><Icon size={21} className={notification.type === "loading" ? "animate-spin motion-reduce:animate-none" : ""}/></div>
          <div className="admin-notice-copy"><p>{title}</p><div>{resolveValue(notification.message, notification)}</div></div>
          <button type="button" className="admin-notice-dismiss" aria-label="Dismiss notification" onClick={() => toast.dismiss(notification.id)}><X size={17}/></button>
        </div>
        <div className="admin-notice-footer"><span>{footer}</span><span>Easy Tinh</span></div>
        {notification.type !== "loading" && Number.isFinite(duration) && <div key={`${notification.type}-${notification.createdAt}`} className="admin-notice-progress" style={{ animationDuration: `${duration}ms` }}/>}
      </div>;
    }}
  </Toaster>;
}
