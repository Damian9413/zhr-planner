import type { ReactNode } from 'react'

// login and register keep the dark look because the logo has light text
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div data-theme="dark" className="grid min-h-svh grid-cols-1 bg-surface font-body text-on-surface lg:grid-cols-12">
      <aside className="relative hidden min-h-svh overflow-hidden lg:col-span-5 lg:block">
        <img src="/ognisko.jpg" alt="Ognisko w lesie" className="absolute inset-0 h-full w-full object-cover" />
      </aside>
      <main className="flex items-center justify-center bg-surface p-gutter-xl lg:col-span-7">{children}</main>
    </div>
  )
}
