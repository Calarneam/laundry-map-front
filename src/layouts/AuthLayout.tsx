import { Outlet } from "react-router-dom"

export default function AuthLayout() {
  return (
    <div className="min-h-screen lg:flex lg:items-center lg:justify-center">
      <div className="w-full lg:max-w-md lg:bg-card lg:rounded-3xl lg:shadow-sm lg:border lg:border-border lg:px-8 lg:py-10 lg:my-8">
        <Outlet />
      </div>
    </div>
  )
}
