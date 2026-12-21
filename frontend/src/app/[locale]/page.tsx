import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/constants/app";

const features = [
	{ title: "Daily planning", description: "Record the laoka you'll eat each day — one entry, decided in seconds." },
	{ title: "Up to 6 ingredients", description: "List every ingredient in your dish, keeping things simple and structured." },
	{ title: "Meal history", description: "Browse past days to remember what you cooked and rediscover favourites." },
];

type Props = {
	params: Promise<{ locale: string }>;
};

const RootPage = async ({ params }: Props) => {
	const { locale } = await params;
	const { userId } = await auth();

	if (userId) {
		redirect(`/${locale}/today`);
	}

	return (
		<div className="flex flex-col min-h-screen">
			{/* Nav */}
			<header className="border-b">
				<div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
					<div className="flex items-center gap-2">
						<img src="/icon.svg" alt={APP_NAME} className="h-7 w-7 rounded-md" />
						<span className="font-semibold">{APP_NAME}</span>
					</div>
					<div className="flex items-center gap-3">
						<Link href={`/${locale}/login`}>
							<Button variant="ghost" size="sm" className="cursor-pointer">
								Sign in
							</Button>
						</Link>
						<Link href={`/${locale}/register`}>
							<Button size="sm" className="cursor-pointer">
								Get started
							</Button>
						</Link>
					</div>
				</div>
			</header>

			{/* Hero */}
			<section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-24 gap-6">
				<h1 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl">What&apos;s the laoka today?</h1>
				<p className="text-muted-foreground text-lg max-w-xl">Plan the side dishes you&apos;ll eat alongside rice — up to 6 ingredients per dish, every day.</p>
				<div className="flex gap-3">
					<Link href={`/${locale}/register`}>
						<Button size="lg" className="cursor-pointer">
							Get started free
						</Button>
					</Link>
					<Link href={`/${locale}/login`}>
						<Button size="lg" variant="outline" className="cursor-pointer">
							Sign in
						</Button>
					</Link>
				</div>
			</section>

			{/* Features */}
			<section className="border-t py-20 px-4">
				<div className="max-w-5xl mx-auto">
					<h2 className="text-2xl font-semibold text-center mb-12">Everything you need</h2>
					<div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
						{features.map((feature) => (
							<div key={feature.title} className="rounded-lg border bg-card p-6 space-y-2">
								<h3 className="font-medium">{feature.title}</h3>
								<p className="text-sm text-muted-foreground">{feature.description}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Footer */}
			<footer className="border-t py-6 text-center text-sm text-muted-foreground">© {new Date().getFullYear()} {APP_NAME}. All rights reserved.</footer>
		</div>
	);
};

export default RootPage;
