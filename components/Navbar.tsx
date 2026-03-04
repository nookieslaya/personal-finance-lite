"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import SignOutButton from "./sign-out-btn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { useSession } from "@/lib/auth/auth-client";

export default function Navbar() {
  const { data: session } = useSession();
  return (
    <nav>
      <div className="flex justify-between border-b border-gray-300">
        <div className="flex gap-3 items-center p-4">
          <div className="bg-black text-white rounded-md py-2 px-3">PF</div>
          <div className="hidden sm:block text-xl font-semibold">Personal Finance Lite</div>
        </div>
        {session?.user ? (
          <div className="flex items-center p-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                  className="h-10 gap-2 rounded-full border border-gray-200 px-2 pr-3 text-gray-700 hover:bg-gray-100 hover:text-black"
              >
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="bg-primary text-white text-xs">
                      {session.user.name?.[0]?.toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="max-w-[140px] truncate text-sm font-medium">
                    {session.user.name}
                  </span>
              </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {session.user.name}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {session.user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <SignOutButton />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="flex gap-3 items-center p-4">
            <Link href="/sign-in">
              <Button>Login</Button>
            </Link>
            <Link href="/sign-up">
              <Button>Start for free</Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
