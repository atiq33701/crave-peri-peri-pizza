import { json } from "@/lib/http";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Lets the floating admin button ask "is the shop logged in on this browser?"
// without exposing anything about the session itself.
export async function GET(request) {
  return json({ loggedIn: isAdmin(request) });
}
