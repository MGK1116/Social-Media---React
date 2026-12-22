import { Loader2 } from "lucide-react";
export default function Spinner({ full }) {
  return (
    <div className={full ? "spinner full" : "spinner"}>
      <Loader2 className="spin" size={28} />
    </div>
  );
}
