import { redirect } from "next/navigation";

// The menu now lives on the home page. Old /menu links (and /menu#drinks style links) land there.
export default function MenuPage() {
  redirect("/");
}
