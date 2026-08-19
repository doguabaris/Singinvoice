import { Prisma } from "@prisma/client";

export function notFound(request, response) {
  response.status(404).json({ message: `Route ${request.method} ${request.originalUrl} was not found` });
}

export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const field = Array.isArray(error.meta?.target) ? error.meta.target.join(", ") : "unique field";
      return response.status(409).json({ message: `A record with this ${field} already exists` });
    }

    if (error.code === "P2025") {
      return response.status(404).json({ message: "Record not found" });
    }

    if (error.code === "P2003") {
      return response.status(409).json({ message: "This record is referenced by another record" });
    }
  }

  if (error.statusCode) {
    return response.status(error.statusCode).json({ message: error.message });
  }

  console.error(error);
  response.status(500).json({ message: "An unexpected server error occurred" });
}
