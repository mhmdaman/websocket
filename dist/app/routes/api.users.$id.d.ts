import { type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
export declare function loader({ params }: LoaderFunctionArgs): Promise<import("@remix-run/node").TypedResponse<{
    user: {
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        role: string;
        updatedAt: Date;
    };
}> | import("@remix-run/node").TypedResponse<{
    error: string;
}>>;
export declare function action({ request, params }: ActionFunctionArgs): Promise<import("@remix-run/node").TypedResponse<{
    user: {
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        role: string;
        updatedAt: Date;
    };
}> | import("@remix-run/node").TypedResponse<{
    success: boolean;
}> | import("@remix-run/node").TypedResponse<{
    error: string;
}>>;
//# sourceMappingURL=api.users.$id.d.ts.map