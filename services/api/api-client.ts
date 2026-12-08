import "server-only";

import { getSession } from "./auth-session";
import { ApiError } from "./api-error";

const DEFAULT_BASE_URL = "https://airbnbnew.cybersoft.edu.vn/";

type QueryValue = string | number | boolean | null | undefined;

export interface ApiRequestOptions extends RequestInit {
  params?: URLSearchParams | Record<string, QueryValue>;
}

export interface ApiRequestContext {
  url: URL;
  init: RequestInit;
}

export type ApiRequestInterceptor = (
  context: ApiRequestContext,
) => ApiRequestContext | Promise<ApiRequestContext>;

export type ApiResponseInterceptor = (
  response: Response,
) => Response | Promise<Response>;

export interface ApiClientOptions {
  baseUrl?: string;
  tokenCybersoft?: string;
}

export class ApiClient {
  private readonly baseUrl: URL;
  private readonly tokenCybersoft: string | undefined;
  private readonly requestInterceptors: ApiRequestInterceptor[] = [];
  private readonly responseInterceptors: ApiResponseInterceptor[] = [];

  constructor(options: ApiClientOptions = {}) {
    this.baseUrl = new URL(options.baseUrl ?? process.env.CYBERSOFT_API_URL ?? DEFAULT_BASE_URL);
    this.tokenCybersoft = options.tokenCybersoft ?? process.env.CYBERSOFT_TOKEN_SECRET;

    this.useRequestInterceptor(({ init, url }) => {
      if (!this.tokenCybersoft?.trim()) {
        throw new Error(
          "CYBERSOFT_TOKEN_SECRET must be configured before making API requests.",
        );
      }

      const headers = new Headers(init.headers);
      headers.set("tokenCybersoft", this.tokenCybersoft.trim());

      return { url, init: { ...init, headers } };
    });

    this.useRequestInterceptor(async ({ init, url }) => {
      const headers = new Headers(init.headers);
      if (!headers.has("token")) {
        const session = await getSession();
        if (session) {
          headers.set("token", session.token);
        }
      }

      return { url, init: { ...init, headers } };
    });
  }

  useRequestInterceptor(interceptor: ApiRequestInterceptor): () => void {
    this.requestInterceptors.push(interceptor);
    return () => this.removeInterceptor(this.requestInterceptors, interceptor);
  }

  useResponseInterceptor(interceptor: ApiResponseInterceptor): () => void {
    this.responseInterceptors.push(interceptor);
    return () => this.removeInterceptor(this.responseInterceptors, interceptor);
  }

  async request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    const { params, ...requestOptions } = options;
    const url = new URL(path.replace(/^\/+/, ""), this.baseUrl);
    this.addParams(url, params);

    const headers = new Headers(requestOptions.headers);
    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }

    let context: ApiRequestContext = {
      url,
      init: {
        ...requestOptions,
        headers,
        cache: requestOptions.cache ?? "no-store",
      },
    };

    for (const interceptor of this.requestInterceptors) {
      context = await interceptor(context);
    }

    let response = await fetch(context.url, context.init);
    for (const interceptor of this.responseInterceptors) {
      response = await interceptor(response);
    }

    if (!response.ok) {
      throw await ApiError.fromResponse(response, context.url.toString());
    }

    const text = await response.text();
    if (!text) {
      return undefined as T;
    }

    try {
      return JSON.parse(text) as T;
    } catch (error) {
      if (error instanceof SyntaxError) {
        return text as T;
      }
      throw error;
    }
  }

  get<T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) {
    return this.request<T>(path, { ...options, method: "GET" });
  }

  post<TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) {
    return this.sendJson<TResponse>("POST", path, body, options);
  }

  put<TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) {
    return this.sendJson<TResponse>("PUT", path, body, options);
  }

  delete<T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) {
    return this.request<T>(path, { ...options, method: "DELETE" });
  }

  private sendJson<TResponse, TBody = unknown>(
    method: "POST" | "PUT",
    path: string,
    body?: TBody,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) {
    const headers = new Headers(options?.headers);
    headers.set("Content-Type", "application/json");

    return this.request<TResponse>(path, {
      ...options,
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }

  private addParams(
    url: URL,
    params: ApiRequestOptions["params"],
  ): void {
    if (!params) {
      return;
    }

    const entries =
      params instanceof URLSearchParams
        ? params.entries()
        : Object.entries(params);

    for (const [key, value] of entries) {
      if (value !== null && value !== undefined) {
        url.searchParams.append(key, String(value));
      }
    }
  }

  private removeInterceptor<T>(
    interceptors: T[],
    interceptor: T,
  ): void {
    const index = interceptors.indexOf(interceptor);
    if (index >= 0) {
      interceptors.splice(index, 1);
    }
  }
}

export const apiClient = new ApiClient();
