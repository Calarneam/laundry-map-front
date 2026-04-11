import { Outlet } from "react-router-dom"
import { WashingMachine } from "lucide-react"

export default function AuthLayout() {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1fr_480px_1fr] lg:items-center lg:bg-[#F2F3FA]">
      {/* Left spacer with subtle brand mark on desktop */}
      <div className="hidden lg:flex lg:items-center lg:justify-center">
        <div className="flex flex-col items-center gap-3 opacity-10">
          <WashingMachine className="size-20 text-primary" strokeWidth={1} />
        </div>
      </div>

      {/* Form card */}
      <div className="w-full lg:bg-card lg:rounded-3xl lg:shadow-[0_4px_32px_rgba(0,0,0,0.06)] lg:border lg:border-border lg:px-10 lg:py-10 lg:my-10">
        <Outlet />
      </div>

      <div className="hidden lg:block" />
    </div>
  )
}
