import Link from "next/link";
import {
  LayoutDashboard,
  BanknoteArrowDown,
  ChartColumnStacked,
  ChartCandlestick,
} from "lucide-react";
export default function Sidebar() {
  return (
    <aside>
      <div className="flex flex-col items-start min-h-[calc(100vh-73px)] space-y-4 md:max-w-[280px] md:w-full p-4 border-r border-gray-200">
        <Link
          href="/"
          className="flex gap-4 w-full font-semibold hover:bg-gray-200 py-2 px-2 md:px-6 rounded-md"
        >
          <LayoutDashboard /> <div className="hidden md:flex">Dashboard</div>
        </Link>
        <Link
          href="/expanses"
          className="flex gap-4 w-full font-semibold hover:bg-gray-200 py-2 px-2 md:px-6  rounded-md"
        >
          <BanknoteArrowDown /> <div className="hidden md:flex">Expenses</div>
        </Link>
        <Link
          href="/categories"
          className="flex gap-4 w-full font-semibold hover:bg-gray-200 py-2 px-2 md:px-6   rounded-md"
        >
          <ChartColumnStacked />{" "}
          <div className="hidden md:flex">Categories</div>
        </Link>
        <Link
          href="/reports"
          className="flex gap-4 w-full font-semibold hover:bg-gray-200 py-2  px-2 md:px-6  rounded-md"
        >
          <ChartCandlestick /> <div className="hidden md:flex"> Reports</div>
        </Link>
      </div>
    </aside>
  );
}
