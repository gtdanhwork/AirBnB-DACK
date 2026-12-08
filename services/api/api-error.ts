export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly statusText: string,
    public readonly url: string,
    public readonly data: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }

  static async fromResponse(response: Response, url: string): Promise<ApiError> {
    const text = await response.text();
    let data: unknown = text || undefined;

    if (text) {
      try {
        data = JSON.parse(text);
      } catch (error) {
        if (!(error instanceof SyntaxError)) {
          throw error;
        }
      }
    }

    const detail =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? `: ${data.message}`
        : "";
    const statusText = response.statusText || "Request failed";

    return new ApiError(
      `API request failed (${response.status} ${statusText})${detail}`,
      response.status,
      response.statusText,
      url,
      data,
    );
  }
}
