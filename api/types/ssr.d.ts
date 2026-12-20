import type { ReactElement } from "react";

export interface PreviewProps {
    contract: unknown;
    bootstrap?: unknown;
    hostElement?: HTMLElement;
}

export declare function WidgetComponent(props: PreviewProps): ReactElement;
