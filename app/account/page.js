import AccountClient from "./AccountClient";
import { site } from "@/app/site";

export const metadata = {
  title: "My Account",
  description: `Your orders with ${site.name}.`,
};

export default function AccountPage() {
  return <AccountClient />;
}
