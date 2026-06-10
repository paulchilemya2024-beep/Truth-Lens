import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { User, LogOut, Library, LogIn, Newspaper } from "lucide-react";

export const UserMenu = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  if (!user) {
    return (
      <Button
        size="sm"
        onClick={() => navigate("/auth")}
        className="gap-1.5 rounded-full bg-primary text-primary-foreground"
      >
        <LogIn className="h-3.5 w-3.5" /> Sign in
      </Button>
    );
  }

  const initial = user.email?.[0]?.toUpperCase() ?? "U";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full border border-white/10 bg-muted/60 text-xs font-bold text-primary"
        >
          {initial}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-2 py-1.5 text-xs text-muted-foreground truncate">{user.email}</div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate("/news")} className="gap-2">
          <Newspaper className="h-4 w-4" /> Recent News
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate("/library")} className="gap-2">
          <Library className="h-4 w-4" /> History & Saved
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut} className="gap-2 text-destructive focus:text-destructive">
          <LogOut className="h-4 w-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
