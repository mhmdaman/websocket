import { type LoaderFunctionArgs } from "@remix-run/node";
export declare function loader(_args: LoaderFunctionArgs): Promise<import("@remix-run/node").TypedResponse<{
    logs: {
        id: string;
        messageId: string;
        operation: string;
        payload: string;
        status: string;
        processedAt: Date;
        expiresAt: Date;
    }[];
}> | import("@remix-run/node").TypedResponse<{
    error: string;
}>>;
//# sourceMappingURL=api.idempotency-log.d.ts.map