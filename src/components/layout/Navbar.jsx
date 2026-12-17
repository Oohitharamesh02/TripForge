
import { User, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-16 items-center justify-end gap-3 bg-slate-900 px-3 shadow-sm sm:px-6">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-900">
        <User size={20} />
      </div>

      <Button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-2 bg-red-600 text-white hover:bg-red-700"
      >
        <LogOut size={17} />
        Logout
      </Button>
    </div>
  );
}

export default Navbar;
