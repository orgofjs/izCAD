import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_DRAWING_FILE_BYTES } from "../files/fileTypes";
import {
  readIncomingDrawingFile,
  type IncomingDrawing,
} from "./incomingDrawing";

describe("incoming Android drawings", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("turns a locally readable URI into a browser File", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("0\nSECTION\n2\nEOF")));
    const drawing: IncomingDrawing = {
      id: "1",
      uri: "content://com.android.externalstorage.documents/document/primary%3Adrawings%2Fplan.dxf",
      name: "shared-plan.dxf",
      mimeType: "application/dxf",
      size: -1,
    };

    const file = await readIncomingDrawingFile(drawing);

    expect(file.name).toBe("shared-plan.dxf");
    expect(file.type).toBe("application/dxf");
    expect(await file.text()).toContain("SECTION");
  });

  const drawing: IncomingDrawing = {
    id: "2", uri: "content://cad/drawing", name: "shared.dxf",
    mimeType: "application/dxf", size: -1,
  };

  it("rejects unsupported formats and remote URIs before reading", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(readIncomingDrawingFile({ ...drawing, name: "file.txt" }))
      .rejects.toMatchObject({ code: "UNSUPPORTED_FORMAT" });
    await expect(readIncomingDrawingFile({ ...drawing, uri: "https://example.com/file.dxf" }))
      .rejects.toMatchObject({ code: "FILE_READ_FAILED" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    "file:///data/data/app/cache/plan.dxf", "data:text/plain,plan", "blob:https://localhost/id",
    "content:///missing", "content://cad/../plan", "content://cad/.%2E/plan", "content://cad/a\\b",
  ])("rejects non-provider or ambiguous URI %s before fetch", async (uri) => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(readIncomingDrawingFile({ ...drawing, uri })).rejects.toMatchObject({ code: "FILE_READ_FAILED" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects empty and oversized metadata before fetching a blob", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(readIncomingDrawingFile({ ...drawing, size: 0 }))
      .rejects.toMatchObject({ code: "EMPTY_FILE" });
    await expect(readIncomingDrawingFile({ ...drawing, size: MAX_DRAWING_FILE_BYTES + 1 }))
      .rejects.toMatchObject({ code: "FILE_TOO_LARGE" });
    for (const size of [NaN, -2, 0.5]) {
      await expect(readIncomingDrawingFile({ ...drawing, size })).rejects.toMatchObject({ code: "FILE_READ_FAILED" });
    }
    await expect(readIncomingDrawingFile({ ...drawing, name: "plan\u202efdp.dwg" }))
      .rejects.toMatchObject({ code: "FILE_READ_FAILED" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("validates unknown-size streams once read", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(new Blob([]))));
    await expect(readIncomingDrawingFile(drawing))
      .rejects.toMatchObject({ code: "EMPTY_FILE" });
  });

  it.each(["pdf", "zip", "rar"])("accepts a local shared %s document", async (extension) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(new Blob(["document"]))));
    const file = await readIncomingDrawingFile({ ...drawing, name: `document.${extension}` });
    expect(file.name).toBe(`document.${extension}`);
    expect(await file.text()).toBe("document");
  });

  it("does not return an incomplete shared file", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(new Blob(["cad"]))));
    await expect(readIncomingDrawingFile({ ...drawing, size: 8 }))
      .rejects.toMatchObject({ code: "FILE_READ_FAILED" });
  });

  it("forwards cancellation to the local file request", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(new Blob(["cad"])));
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();
    const file = await readIncomingDrawingFile(drawing, controller.signal);
    expect(await file.text()).toBe("cad");
    expect(fetchMock).toHaveBeenCalledWith(drawing.uri,
      { signal: controller.signal, cache: "no-store", redirect: "error" });
  });

  it("cancels an oversized response as soon as headers arrive", async () => {
    const cancel = vi.fn();
    const response = new Response(new ReadableStream({ cancel }), {
      headers: { "content-length": String(MAX_DRAWING_FILE_BYTES + 1) },
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
    await expect(readIncomingDrawingFile(drawing)).rejects.toMatchObject({ code: "FILE_TOO_LARGE" });
    expect(cancel).toHaveBeenCalledOnce();
  });

  it("cancels unknown-size streams before buffering beyond the memory limit", async () => {
    const cancel = vi.fn();
    const chunk = new Uint8Array(1024 * 1024);
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) { controller.enqueue(chunk); },
      cancel,
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(stream)));
    await expect(readIncomingDrawingFile(drawing))
      .rejects.toMatchObject({ code: "FILE_TOO_LARGE" });
    expect(cancel).toHaveBeenCalledOnce();
  });
});
