
import { User, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const userName =
    user?.fullName ||
    user?.full_name ||
    user?.name ||
    user?.username ||
    "User";

  const userEmail = user?.email || "Email not available";

  const profileInitial = userName.trim().charAt(0).toUpperCase() || "U";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-16 items-center justify-end bg-slate-900 px-3 shadow-sm sm:px-6">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg font-bold text-slate-900 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="User account menu"
          >
            {profileInitial}
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent>
          <div className="flex items-center gap-3 p-3">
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

          <DropdownMenuSeparator />

          <DropdownMenuItem onSelect={() => navigate("/profile")}>
            <User size={18} />
            Profile
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={handleLogout}
            className="text-red-600 focus:bg-red-50 focus:text-red-700"
          >
            <LogOut size={18} />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default Navbar;
