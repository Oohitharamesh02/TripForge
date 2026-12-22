
import { useEffect, useRef, useState } from "react";
import { UserRound, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const userName =
    user?.fullName ||
    user?.full_name ||
    user?.name ||
    user?.username ||
    "User";

  const userEmail = user?.email || "Email not available";

  const profileInitial = userName.trim().charAt(0).toUpperCase() || "U";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleProfile = () => {
    setIsDropdownOpen(false);
    navigate("/profile");
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-16 items-center justify-end bg-slate-900 px-3 shadow-sm sm:px-6">
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg font-bold text-slate-900 transition hover:bg-slate-100"
          aria-label="User account menu"
          aria-expanded={isDropdownOpen}
        >
          {profileInitial}
        </button>

        {isDropdownOpen && (
          <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center gap-3 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-600">
                {profileInitial}
              </div>

              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">
                  {userName}
                </p>

                <p className="truncate text-sm text-slate-500">
                  {userEmail}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 p-2">
              <Button
                type="button"
                variant="ghost"
                onClick={handleProfile}
                className="flex w-full items-center justify-start gap-3 text-slate-700 hover:bg-slate-100"
              >
                <UserRound size={19} />
                Profile
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={handleLogout}
                className="flex w-full items-center justify-start gap-3 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut size={19} />
                Logout
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Navbar;
