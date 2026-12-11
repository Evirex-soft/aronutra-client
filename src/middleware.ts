import { withAuth } from "next-auth/middleware";

export default withAuth({
    pages: {
        signIn: "/login",
    },
});

export const config = {
    matcher: [
        "/wishlist/:path*",
        "/orders/:path*",
        "/profile/:path*",
    ],
};
