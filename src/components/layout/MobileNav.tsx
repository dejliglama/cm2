import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useClients } from '@/hooks/useClients';
import { useClientFilter } from '@/contexts/ClientFilterContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Megaphone,
  Lightbulb,
  BarChart3,
  Bell,
  Settings,
  Menu,
  ChevronDown,
} from 'lucide-react';
import * as Select from '@radix-ui/react-select';
import { cn } from '@/lib/utils';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

const navigation: NavItem[] = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Clients', href: '/clients', icon: Users },
  { name: 'Events', href: '/events', icon: Calendar },
  { name: 'Meta Campaigns', href: '/campaigns', icon: Megaphone },
  { name: 'Campaign Ideas', href: '/ideas', icon: Lightbulb },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Notifications', href: '/notifications', icon: Bell },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function MobileNav() {
  const location = useLocation();
  const { user } = useAuth();
  const { data: clients } = useClients();
  const { selectedClientId, setSelectedClientId } = useClientFilter();
  const [open, setOpen] = useState(false);

  const getInitials = (email: string) => {
    return email
      .split('@')[0]
      .split('.')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="lg:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 p-0">
        <div className="flex h-full flex-col">
          {/* Logo & Brand */}
          <SheetHeader className="border-b border-gray-200 p-6">
            <SheetTitle className="text-xl font-bold text-gray-900">
              SoMe Manager
            </SheetTitle>
          </SheetHeader>

          {/* Client Filter */}
          <div className="px-4 py-4">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">
              Filter by Client
            </label>
            <Select.Root
              value={selectedClientId || 'all'}
              onValueChange={(value) => setSelectedClientId(value === 'all' ? null : value)}
            >
              <Select.Trigger
                className={cn(
                  "flex w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm",
                  "hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                )}
              >
                <Select.Value />
                <Select.Icon>
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </Select.Icon>
              </Select.Trigger>

              <Select.Portal>
                <Select.Content
                  className="overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg z-50"
                  position="popper"
                  sideOffset={5}
                >
                  <Select.Viewport className="p-1">
                    <Select.Item
                      value="all"
                      className="relative flex cursor-pointer select-none items-center rounded px-8 py-2 text-sm outline-none hover:bg-gray-100 focus:bg-gray-100"
                    >
                      <Select.ItemText>All Clients</Select.ItemText>
                    </Select.Item>

                    {clients?.map((client) => (
                      <Select.Item
                        key={client.id}
                        value={client.id}
                        className="relative flex cursor-pointer select-none items-center rounded px-8 py-2 text-sm outline-none hover:bg-gray-100 focus:bg-gray-100"
                      >
                        <Select.ItemText>{client.name}</Select.ItemText>
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </div>

          <Separator />

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  <span className="flex-1">{item.name}</span>
                  {item.badge && (
                    <Badge variant="secondary" className="ml-auto">
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </nav>

          <Separator />

          {/* User Profile */}
          <div className="p-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user?.user_metadata?.avatar_url} />
                <AvatarFallback className="bg-blue-500 text-white text-sm">
                  {user?.email ? getInitials(user.email) : 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.user_metadata?.full_name || 'User'}
                </p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
