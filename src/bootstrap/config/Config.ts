import { parseBootstrap, parseConfig, type WidgetConfig as ParsedConfig } from "./ConfigSchema.ts";
import type { WidgetActivity } from "@reactedge/framework/activity";

export type WidgetConfig = Readonly<ParsedConfig>;

export const WIDGET_ID = 'categoryfeatured';

export function readPreviewConfig(rawContract: unknown): WidgetConfig {
    return Object.freeze(parseConfig(rawContract));
}

export function resolveCards(contract: WidgetConfig, bootstrap: unknown): WidgetConfig | null {
    if (bootstrap === undefined) return contract;
    if (!Array.isArray(bootstrap) || bootstrap.length === 0) return null;

    const cards = parseBootstrap(bootstrap);
    return Object.freeze({ ...contract, data: { ...contract.data, cards } });
}

export function readWidgetConfig(
    rawContract: unknown,
    bootstrap: unknown,
    activity?: WidgetActivity
): WidgetConfig | null {
    try {
        const config = resolveCards(readPreviewConfig(rawContract), bootstrap);
        if (config) activity?.log('bootstrap', 'Config resolved', config);
        return config;
    } catch (error) {
        activity?.log(
            'bootstrap',
            'Invalid widget contract',
            error instanceof Error ? error.message : error,
            'error'
        );
        throw error;
    }
}
