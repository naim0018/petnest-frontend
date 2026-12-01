import {
  LayoutDashboard,
  Bookmark,
  History,
  Settings,
  Headphones,
  Store,
  PlusCircle,
  ShoppingBag,
} from "lucide-react";
import { NavGroup } from "./types";

export const userNavItems: NavGroup[] = [
  {
    group: "Dashboard",
    items: [
      { name: "Dashboard", path: "/user/dashboard", icon: LayoutDashboard },
      { name: "Bookmarked Guides", path: "/user/bookmarks", icon: Bookmark },
      { name: "My Activity", path: "/user/activity", icon: History },
      { name: "Settings", path: "/user/settings", icon: Settings },
    ],
  },
  {
    group: "Store",
    items: [
      { name: "Store", path: "/user/store", icon: Store },
      { name: "Create Listing", path: "/user/store/create-listing", icon: PlusCircle },
      { name: "Orders", path: "/user/store/orders", icon: ShoppingBag },
    ],
  },
  {
    group: "Explore PetNest",
    items: [
      { name: "Help & Support", path: "/user/help/support", icon: Headphones },
    ],
  },
];
