import { type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
export declare function loader(_args: LoaderFunctionArgs): Promise<import("@remix-run/node").TypedResponse<{
    notifications: {
        id: string;
        messageId: string;
        payload: string;
        type: string;
        body: string;
        title: string;
        createdAt: Date;
        readAt: Date | null;
        userId: string | null;
    }[];
}> | import("@remix-run/node").TypedResponse<{
    error: string;
}>>;
export declare function action({ request }: ActionFunctionArgs): Promise<import("@remix-run/node").TypedResponse<{
    error: string;
}> | import("@remix-run/node").TypedResponse<{
    success: boolean;
    messageId: string | undefined;
    reason: string | undefined;
}>>;
//# sourceMappingURL=api.notifications.d.ts.map