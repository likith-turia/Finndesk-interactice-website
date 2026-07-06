import { Bell } from "lucide-react";
import ComingSoon from "@/components/shell/coming-soon";

export default function NoticesPage() {
  return (
    <ComingSoon
      icon={Bell}
      title="Notice Management"
      description="Track government notices and manage response workflows across all your GSTINs — coming soon."
    />
  );
}
