This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## API client

The server-only fetch client in `services/api` uses the API URL from Swagger by default. Configure `CYBERSOFT_TOKEN_SECRET` in `.env.local`; optionally set `CYBERSOFT_API_URL` to override the base URL. The secret is attached as Swagger's required `tokenCybersoft` header and is never exposed to browser code.

```ts
import { apiClient } from "@/services/api";
import type { PhongViewModel } from "@/types/dto";

const rooms = await apiClient.get<PhongViewModel[]>("/api/phong-thue");
```

Non-2xx responses throw `ApiError`, which includes the HTTP status, response URL, and parsed response body. Request and response interceptors can be registered with `useRequestInterceptor` and `useResponseInterceptor`.

The `/register` and `/login` forms validate in the browser and again in Server Actions. Registration submits to Swagger's `POST /api/auth/signup`; login submits to `POST /api/auth/signin`, stores the returned token and user ID in seven-day HttpOnly, SameSite=Lax cookies, and redirects to `/`. The user ID cookie is signed with `CYBERSOFT_TOKEN_SECRET`. The API client forwards the token in Swagger's `token` header. `getSession()` returns `{ token, userId? }` or `null`; `logout()` clears the local session cookies. Swagger does not define a logout endpoint, so logout only clears the local session.

The `/profile` page fetches the signed-in user's details with `GET /api/users/{id}` and updates name, email, and phone with `PUT /api/users/{id}`. Booked rooms load from `GET /api/dat-phong/lay-theo-nguoi-dung/{MaNguoiDung}` and include room details from `GET /api/phong-thue/{id}`. Profile pictures upload through `POST /api/users/upload-avatar` as multipart `formFile`; the API client supplies the session `token` and server-only `tokenCybersoft` headers. Avatar uploads are limited to 4 MB.

The `/admin/users` page requires an authenticated user whose API role is `ADMIN`. It lists users from `GET /api/users/phan-trang-tim-kiem` with page sizes of 10, 25, or 50, creates accounts with `POST /api/users`, updates accounts with `PUT /api/users/{id}`, and deletes with `DELETE /api/users?id={id}`. Mutating server actions re-check the administrator role.

The `/admin/management` locations tab also requires the `ADMIN` role. It reads locations from `GET /api/vi-tri/phan-trang-tim-kiem` with page sizes of 10, 25, or 50, creates with `POST /api/vi-tri`, updates with `PUT /api/vi-tri/{id}`, and deletes with `DELETE /api/vi-tri/{id}`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
