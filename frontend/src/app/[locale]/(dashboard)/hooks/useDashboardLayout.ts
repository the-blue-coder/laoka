"use client";

import { usePathname } from "@/lib/i18n";
import { useClerk } from "@clerk/nextjs";
import { History, Settings, ShoppingBasket, UtensilsCrossed } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";

const useDashboardLayout = (initialCollapsed: boolean) => {
	const pathname = usePathname();
	const { signOut } = useClerk();
	const t = useTranslations("nav");

	const [isSidebarCollapsed, setIsSidebarCollapsedLocal] = useState(initialCollapsed);
	const [isMobileOpen, setIsMobileOpen] = useState(false);

	const navItems = [
		{ href: "/today", icon: UtensilsCrossed, label: t("todaysLaoka") },
		{ href: "/ingredients", icon: ShoppingBasket, label: t("ingredients") },
		{ href: "/history", icon: History, label: t("history") },
		{ href: "/settings", icon: Settings, label: t("settings") },
	];

	const showExpanded = !isSidebarCollapsed || isMobileOpen;
	const signOutLabel = t("signOut");

	const setIsSidebarCollapsed = useCallback((val: boolean) => {
		document.cookie = `sidebar-collapsed=${val ? "1" : ""}; path=/; max-age=${60 * 60 * 24 * 365}`;
		setIsSidebarCollapsedLocal(val);
	}, []);

	const toggleSidebar = useCallback(() => {
		setIsSidebarCollapsed(!isSidebarCollapsed);
	}, [isSidebarCollapsed, setIsSidebarCollapsed]);

	const resetMobileOpen = useCallback(() => {
		setIsMobileOpen(false);
	}, []);

	const toggleMobileSidebar = useCallback(() => {
		setIsMobileOpen((prev) => !prev);
	}, []);

	const isNavActive = useCallback(
		(href: string) => {
			if (href === "/today") {
				return pathname === "/today";
			}
			return pathname === href || pathname.startsWith(href + "/");
		},
		[pathname]
	);

	const handleSignOut = useCallback(async () => {
		await signOut({ redirectUrl: "/" });
	}, [signOut]);

	return {
		isMobileOpen,
		isSidebarCollapsed,
		navItems,
		pathname,
		showExpanded,
		signOutLabel,
		handleSignOut,
		isNavActive,
		resetMobileOpen,
		toggleMobileSidebar,
		toggleSidebar,
	};
};

export default useDashboardLayout;
