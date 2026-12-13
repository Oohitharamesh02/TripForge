
import { User } from "lucide-react";

function Navbar() {
  return (
    <div className="h-16 bg-slate-900 flex items-center justify-end px-3 sm:px-6 shadow-sm">
      <div className="w-9 h-9 rounded-full bg-white text-slate-900 flex items-center justify-center shrink-0">
        <User size={20} />
      </div>
    </div>
  );
}

export default Navbar;
