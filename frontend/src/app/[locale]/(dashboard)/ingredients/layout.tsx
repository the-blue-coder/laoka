import { getTranslations } from "next-intl/server";

export const generateMetadata = async () => {
	const t = await getTranslations("nav");
	return { title: t("ingredients") };
};

const IngredientsSectionLayout: React.FC<TIngredientsSectionLayoutProps> = ({ children }) => {
	return children;
};

type TIngredientsSectionLayoutProps = {
	children: React.ReactNode;
};

export default IngredientsSectionLayout;
