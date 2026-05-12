import { NextResponse } from "next/server";

export function errorHandler(error) {
  console.error(error);

  if (error.isOperational) {
    return NextResponse.json(
      {
        status: error.status,
        error: error.message,
      },
      {
        status: error.statusCode,
      },
    );
  }

  if (error?.code === "P2025") {
    return NextResponse.json({ error: "Record not found" }, { status: 404 });
  }

  if (error?.code === "P2002") {
    return NextResponse.json({ error: "Duplicate value" }, { status: 409 });
  }

  return NextResponse.json(
    {
      error: "Internal Server Error",
    },
    {
      status: 500,
    },
  );
}
