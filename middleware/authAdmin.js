import { clerkClient } from "@clerk/nextjs/server";

const authAdmin = async (userId) => {
  try {
    if (!userId) return false;
    const client = await clerkClient();
    const user = await client.users.getUser(userId);

    return user.publicMetadata?.role === "admin";
  } catch (error) {
    console.error(error);
    return false;
  }
};

export default authAdmin;
