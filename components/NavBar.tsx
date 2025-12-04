'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FolderKanban, User, LogOut } from 'lucide-react';
import { logoutUser } from '@/lib/auth';
import { User as UserType } from '@/lib/auth';

interface NavBarProps {
  user: UserType;
}

export function NavBar({ user }: NavBarProps) {
  const router = useRouter();

  async function handleLogout() {
    await logoutUser();
    router.push('/login');
    router.refresh();
  }

  return (
    <nav className="border-b bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/projects" className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center">
                <FolderKanban className="h-5 w-5 text-white" />
              </div>
              <span className="font-semibold text-lg">ProjectDoc Manager</span>
            </Link>
            <div className="ml-10 flex items-center space-x-4">
              <Link
                href="/projects"
                className="text-slate-700 hover:text-slate-900 px-3 py-2 text-sm font-medium transition-colors"
              >
                Projects
              </Link>
            </div>
          </div>
          <div className="flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span>{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  );
}
