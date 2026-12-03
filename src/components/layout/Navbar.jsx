import {
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  Expand,
  Shrink,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../features/auth/hooks/useAuth";

export default function Navbar({
  isSidebarCollapsed = false,
  onMenuClick,
  onSidebarToggle,
}) {
  // full screen functionality
  const [isFullscreen, setIsFullscreen] = useState(() =>
    Boolean(document.fullscreenElement),
  );

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch (error) {
      console.error("Unable to change fullscreen mode:", error);
    }
  };

  const { user } = useAuth();
  const displayName = user?.username || "Admin ";
  const displayRole = user?.role || "ADMIN";
  const [currentTime, setCurrentTime] = useState(new Date());

  const initials = useMemo(() => {
    return displayName
      .split(" ")
      .map((name) => name[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [displayName]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <header className="sticky top-0 z-30 border-b border-[#DFE5DF] bg-white px-4 sm:px-6">
      <div className="flex h-14 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-lg border cursor-pointer border-[#DFE5DF] p-2 text-[#647067] lg:hidden"
            aria-label="Open sidebar"
          >
            <PanelLeftOpen size={20} />
          </button>

          <button
            type="button"
            onClick={onSidebarToggle}
            className="hidden rounded-lg cursor-pointer border border-[#DFE5DF] p-2 text-[#647067] transition hover:bg-[#EDF2ED] hover:text-[#202923] lg:inline-flex"
            aria-label={isSidebarCollapsed ? "Show sidebar" : "Hide sidebar"}
            title={isSidebarCollapsed ? "Show sidebar" : "Hide sidebar"}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>

          {/* <label className="relative hidden w-72 sm:block lg:w-96">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A98AA]"
            />
            <input
              type="search"
              placeholder="Search"
              className="h-9 w-full rounded-lg border border-[#DFE5DF] bg-[#F3F5F2] pl-9 pr-3 text-sm text-[#202923] outline-none transition placeholder:text-[#8A98AA] focus:border-[#345C48] focus:bg-white focus:ring-2 focus:ring-[#345C48]/10"
            />
          </label> */}
        </div>

        <div className="flex items-center cursor-pointer gap-4">
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#475569] transition hover:bg-[#EDF2ED]"
          >
            {isFullscreen ? <Shrink size={19} /> : <Expand size={19} />}
          </button>
          <div className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-[#202923] sm:block">
            {formattedTime}
          </div>

          <button
            type="button"
            className="relative rounded-lg p-2 text-[#475569] transition cursor-pointer hover:bg-[#EDF2ED]"
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#D92525]" />
          </button>

          <Link
            to="/profile"
            className="flex items-center gap-3 rounded-lg p-1 transition hover:bg-[#EDF2ED]"
          >
            {user?.profile ? (
              <img
                src={user.profile}
                alt={displayName}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F5F2] text-xs font-bold text-[#345C48] ring-1 ring-[#B4C8B8]">
                {initials}
              </div>
            )}
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-[#202923]">
                {displayName}
              </p>
              <p className="text-[11px] text-[#647067]">{displayRole}</p>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
