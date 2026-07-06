import { FileSignature } from "lucide-react";
import ComingSoon from "@/components/shell/coming-soon";

export default function DscPage() {
  return (
    <ComingSoon
      icon={FileSignature}
      title="DSC Module"
      description="Get alerted before your digital signature certificates expire — coming soon."
    />
  );
}
