import type { Metadata } from "next";
import "../globals.css";
import QueryProvider from "@/components/providers/QueryProvider";
import { APP_NAME } from "@/constants/app";
import { ClerkProvider } from "@clerk/nextjs";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/lib/i18n";

export const metadata: Metadata = {
	title: { default: APP_NAME, template: `%s - ${APP_NAME}` },
	description: "Plan your daily laoka — up to 6 ingredients per dish.",
	robots: { index: true, follow: true },
	manifest: "/manifest.webmanifest",
	themeColor: "#e85d04",
};

const RootLayout = async ({ children, params }: TRootLayoutProps) => {
	const { locale } = await params;

	if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
		notFound();
	}

	const messages = await getMessages();

	return (
		<ClerkProvider>
			<html lang={locale} className="h-full antialiased">
				<body className="min-h-full flex flex-col">
					<NextIntlClientProvider messages={messages}>
						<QueryProvider>{children}</QueryProvider>
					</NextIntlClientProvider>
				</body>
			</html>
		</ClerkProvider>
	);
};

type TRootLayoutProps = {
	children: React.ReactNode;
	params: Promise<{ locale: string }>;
};

export default RootLayout;
