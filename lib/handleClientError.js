export function handleClientError(error) {
  const status = error?.response?.status;

  if (status) {
    const message =
      error?.response?.data?.message || error?.response?.data?.error;

    switch (status) {
      case 400:
        return message || "Bad request. Please check your input.";

      case 401:
        return message || "Unauthorized. Please login again.";

      case 403:
        return message || "Forbidden. You don't have permission to do this.";

      case 404:
        return message || "Resource not found.";

      case 408:
        return "Request timeout. Please try again.";

      case 422:
        return message || "Validation error. Please check your data.";

      case 429:
        return "Too many requests. Please slow down.";

      default:
        if (status >= 500) {
          return message || "Internal server error. Please try again later.";
        }
        return message || `Server error (${status})`;
    }
  }

  if (error?.request) {
    return "Network error. Please check your connection or backend status.";
  }

  return error?.message || "An unexpected error occurred.";
}
