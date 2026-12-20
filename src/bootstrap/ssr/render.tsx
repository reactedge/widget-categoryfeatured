import { renderToString } from "react-dom/server";
import { WidgetComponent } from "./WidgetComponent.tsx";

export const renderHtml = (
    config: unknown,
    _runtime?: unknown,
    bootstrap?: unknown
): string => renderToString(
    <WidgetComponent contract={config} bootstrap={bootstrap} />
);
