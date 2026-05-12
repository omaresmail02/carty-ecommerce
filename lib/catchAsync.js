import { errorHandler } from "./errorHandler";

export function catchAsync(fn) {
  return async function (req, context) {
    try {
      return await fn(req, context);
    } catch (error) {
      return errorHandler(error);
    }
  };
}
