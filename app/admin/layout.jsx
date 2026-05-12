import AdminLayout from "@/components/admin/AdminLayout";
import { Show, SignIn } from "@clerk/nextjs";

export const metadata = {
  title: "Carty. - Admin",
  description: "Carty. - Admin",
};

export default function RootAdminLayout({ children }) {
  return (
    <>
      <Show when="signed-in">
        <AdminLayout>{children}</AdminLayout>
      </Show>

      <Show when="signed-out">
        <div className="min-h-screen flex items-center justify-center">
          <SignIn forceRedirectUrl="/admin" routing="hash" />
        </div>
      </Show>
    </>
  );
}
