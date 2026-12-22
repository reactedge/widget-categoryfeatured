import {readPreviewConfig, resolveCards} from "../config/Config.ts";
import {WidgetCategoryFeatured} from "../../components/WidgetCategoryFeatured.tsx";

type Props = {
    contract?: unknown;
    bootstrap?: unknown;
};

export const WidgetView = ({ contract, bootstrap }: Props) => {
    const config = resolveCards(readPreviewConfig(contract), bootstrap);

    if (!config) return null;

    return <WidgetCategoryFeatured config={config} />
};

