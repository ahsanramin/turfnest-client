import { APPLE_ICON_PNG_BASE64 } from "@/lib/logo-assets";

export const dynamic = "force-static";

export function GET() {
  return new Response(Buffer.from(APPLE_ICON_PNG_BASE64, "base64"), {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=604800, immutable" },
  });
}
