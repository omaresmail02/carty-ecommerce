import { prisma } from "@/db";

const authSeller = async (userId) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { store: true },
    });
    if (
      user.role === "seller" &&
      user.store?.status === "approved" &&
      user.store?.isActive
    ) {
      return user.store.id;
    }
    return false;
  } catch (error) {
    console.log(error);
    return false;
  }
};

export default authSeller;
