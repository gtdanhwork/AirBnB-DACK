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

    const record =
      typeof data === "object" && data !== null
        ? (data as Record<string, unknown>)
        : null;
    const content =
      typeof record?.content === "string" ? record.content.trim() : "";
    const message =
      typeof record?.message === "string" ? record.message.trim() : "";
    const reason =
      content && message && content !== message
        ? `${message} (${content})`
        : content || message;
    const detail = reason ? `: ${reason}` : "";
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
