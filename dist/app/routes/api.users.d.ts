import { type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
export declare function loader(_args: LoaderFunctionArgs): Promise<import("@remix-run/node").TypedResponse<{
    users: {
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        role: string;
        updatedAt: Date;
    }[];
}> | import("@remix-run/node").TypedResponse<{
    error: string;
}>>;
export declare function action({ request }: ActionFunctionArgs): Promise<import("@remix-run/node").TypedResponse<{
    error: string;
}> | import("@remix-run/node").TypedResponse<{
    user: {
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        role: string;
        updatedAt: Date;
    };
}>>;
//# sourceMappingURL=api.users.d.ts.map