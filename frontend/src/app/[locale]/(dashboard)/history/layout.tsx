import { getTranslations } from "next-intl/server";

export const generateMetadata = async () => {
	const t = await getTranslations("nav");
	return { title: t("history") };
};

const HistorySectionLayout: React.FC<THistorySectionLayoutProps> = ({ children }) => {
	return children;
};

type THistorySectionLayoutProps = {
	children: React.ReactNode;
};

export default HistorySectionLayout;
