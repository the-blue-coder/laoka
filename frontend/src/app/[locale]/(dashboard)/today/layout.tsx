import { getTranslations } from "next-intl/server";

export const generateMetadata = async () => {
	const t = await getTranslations("nav");
	return { title: t("todaysLaoka") };
};

const TodaySectionLayout: React.FC<TTodaySectionLayoutProps> = ({ children }) => {
	return children;
};

type TTodaySectionLayoutProps = {
	children: React.ReactNode;
};

export default TodaySectionLayout;
