


import type {
  IReadRequest,
  BackendErrorPayload
} from '@/app-types';
import type {
  ITag,
  ITagReadResponse,
  ITagPropertyReadResponse,
} from "@/features";
import {
  AppError,
} from "@/app-types";
import {
  ZTagPropertyReadResponse,
} from "@/features";
import {
  getToken,
  GenericCode,
  GenericError
} from '@/api/auth';
import {
  adaptTags,
  adaptReadRequest,
  ApiEndpoints,
} from "@/api/adapter";





export async function postTag(t: ITag[]) {
  const url = `/api/${ApiEndpoints.updateTag}`;
  try {
    const token = await getToken();
    if (!token) {
      throw new AppError(GenericError, 500);
    }
    const adapted = adaptTags(t);
    const req = new Request(url, {
      method: "POST",
      body: JSON.stringify({ tags: adapted }),
      headers: {
        "Content-Type": "application/json",
        "Accept": "*/*",
        "Authorization": token,
      },
    });
    const res = await fetch(req);

    if (!res.ok) {
      let payload: BackendErrorPayload | undefined;
      try {
        payload = await res.json();
      } catch {
        // Response wasn't JSON (e.g., gateway crash)
      }
      const rId: string | null = res.headers.get("X-Request-Id");
      throw new AppError(payload?.message || GenericError, res.status, rId, payload);
    }

    return await res.json();
  } catch (e) {
    if (e instanceof AppError) throw e;

    // Catch browser level network dropouts ("Failed to fetch" / "NetworkError")
    throw new AppError(GenericError, 0, undefined, { code: GenericCode, message: (e as Error).message });
  }
}


export async function getTag(opts: IReadRequest): Promise<ITagReadResponse> {
  const url = `/api/${ApiEndpoints.readTag}`;
  try {
    const token = await getToken();
    if (!token) {
      throw new AppError(GenericError, 500);
    }
    const adapted = adaptReadRequest(opts);
    const req = new Request(url, {
      method: "POST",
      body: JSON.stringify(adapted),
      headers: {
        "Content-Type": "application/json",
        "Accept": "*/*",
        "Authorization": token,
      },
    });
    const res = await fetch(req);
    if (!res.ok) {
      let payload: BackendErrorPayload | undefined;
      try {
        payload = await res.json();
        // console.info({ payload })
      } catch {
        // Response wasn't JSON (e.g., gateway crash)
      }

      const rId: string | null = res.headers.get("X-Request-Id");
      throw new AppError(payload?.message || GenericError, res.status, rId, payload);
    }
    const data = await res.json();
    // console.info({ data })
    return data;

  } catch (e) {
    // console.info({ e });
    if (e instanceof AppError) throw e;
    // Catch browser level network dropouts ("Failed to fetch" / "NetworkError")
    throw new AppError(GenericError, 0, undefined, { code: GenericCode, message: (e as Error).message });
  }
}

export async function getTagSummary(opts: IReadRequest): Promise<ITagReadResponse> {
  const url = `/api/${ApiEndpoints.readTagSummary}`;
  try {
    const token = await getToken();
    if (!token) {
      throw new AppError(GenericError, 500);
    }
    const adapted = adaptReadRequest(opts);
    const req = new Request(url, {
      method: "POST",
      body: JSON.stringify(adapted),
      headers: {
        "Content-Type": "application/json",
        "Accept": "*/*",
        "Authorization": token,
      },
    });
    const res = await fetch(req);
    if (!res.ok) {
      let payload: BackendErrorPayload | undefined;
      try {
        payload = await res.json();
        // console.info({ payload })
      } catch {
        // Response wasn't JSON (e.g., gateway crash)
      }

      const rId: string | null = res.headers.get("X-Request-Id");
      throw new AppError(payload?.message || GenericError, res.status, rId, payload);
    }
    const data = await res.json();
    // console.info({ data })
    return data;

  } catch (e) {
    // console.info({ e });
    if (e instanceof AppError) throw e;
    // Catch browser level network dropouts ("Failed to fetch" / "NetworkError")
    throw new AppError(GenericError, 0, undefined, { code: GenericCode, message: (e as Error).message });
  }
}


export async function getTagProperty(opts: IReadRequest): Promise<ITagPropertyReadResponse> {
  const url = `/api/${ApiEndpoints.readTagProperty}`;
  try {
    const token = await getToken();
    if (!token) {
      throw new AppError(GenericError, 500);
    }
    const adapted = adaptReadRequest(opts);
    const req = new Request(url, {
      method: "POST",
      body: JSON.stringify(adapted),
      headers: {
        "Content-Type": "application/json",
        "Accept": "*/*",
        "Authorization": token,
      },
    });
    const res = await fetch(req);
    if (!res.ok) {
      let payload: BackendErrorPayload | undefined;
      try {
        payload = await res.json();
      } catch {
        // Response wasn't JSON (e.g., gateway crash)
      }
      const rId: string | null = res.headers.get("X-Request-Id");
      throw new AppError(payload?.message || GenericError, res.status, rId, payload);
    }

    const data = await res.json();
    return ZTagPropertyReadResponse.parse(data);
  } catch (e) {
    if (e instanceof AppError) throw e;

    // Catch browser level network dropouts ("Failed to fetch" / "NetworkError")
    throw new AppError(GenericError, 0, undefined, { code: GenericCode, message: (e as Error).message });
  }
}
