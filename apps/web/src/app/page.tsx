import { redirect } from "next/navigation";

// Root → redirect to dashboard (auth middleware will redirect to /login if not authenticated)
export default function RootPage() {
  redirect("/map");
}
