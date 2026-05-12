import StoreLayout from "@/components/store/StoreLayout";
import { Show, SignIn } from "@clerk/nextjs";

export const metadata = {
  title: "Carty. - Store Dashboard",
  description: "Carty. - Store Dashboard",
};

export default function RootAdminLayout({ children }) {
  return (
    <>
      <Show when="signed-in">
        <StoreLayout>{children}</StoreLayout>
      </Show>

      <Show when="signed-out">
        <div className="min-h-screen flex items-center justify-center">
          <SignIn forceRedirectUrl="/store" routing="hash" />
        </div>
      </Show>
    </>
  );
}
