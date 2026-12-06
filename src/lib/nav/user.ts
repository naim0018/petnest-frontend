import {
  LayoutDashboard,
  Bookmark,
  History,
  Settings,
  Headphones,
  Store,
} from "lucide-react";
import { NavGroup } from "./types";

export const userNavItems: NavGroup[] = [
  {
    group: "Dashboard",
    items: [
      { name: "Overview", path: "/user/dashboard", icon: LayoutDashboard },
      { name: "Bookmarked Guides", path: "/user/bookmarks", icon: Bookmark },
      { name: "My Activity", path: "/user/activity", icon: History },
      { name: "Settings", path: "/user/settings", icon: Settings },
    ],
  },
  {
    group: "Store",
    items: [
      {
        name: "Store",
        path: "/user/store",
        icon: Store,
        children: [
          { name: "Overview", path: "/user/store" },
          { name: "Create Listing", path: "/user/store/create-listing" },
          { name: "Orders", path: "/user/store/orders" },
          { name: "Store Settings", path: "/user/store/settings" },
        ],
      },
    ],
  },
  {
    group: "Support",
    items: [
      { name: "Help & Support", path: "/user/help/support", icon: Headphones },
    ],
  },
];
