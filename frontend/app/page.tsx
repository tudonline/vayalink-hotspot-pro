import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-black">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:static lg:w-auto  lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30 text-blue-600 font-bold">
          VayaLink Hotspot Pro
        </p>
      </div>

      <div className="relative flex flex-col items-center place-items-center before:absolute before:h-[300px] before:w-[480px] before:-translate-x-1/2 before:rounded-full before:bg-gradient-radial before:from-white before:to-transparent before:blur-2xl before:content-[''] after:absolute after:-z-20 after:h-[180px] after:w-[240px] after:translate-x-1/3 after:bg-gradient-conic after:from-sky-200 after:via-blue-200 after:blur-2xl after:content-[''] before:dark:bg-gradient-to-br before:dark:from-transparent before:dark:to-blue-700 before:dark:opacity-10 after:dark:from-sky-900 after:dark:via-[#0141ff] after:dark:opacity-40 before:lg:h-[360px]">
        <img src="/logo-transparent.png" alt="VayaLink Logo" className="w-64 mb-8 drop-shadow-2xl" />
        <h1 className="text-5xl font-black tracking-tighter sm:text-7xl bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent text-center">
          Cloud-Managed <br /> Hotspots
        </h1>
      </div>

      <div className="mb-32 grid text-center lg:mb-0 lg:w-full lg:max-w-5xl lg:grid-cols-2 lg:text-left mt-12 gap-8">
        <div className="flex justify-center lg:justify-end">
          <Link href="/login">
            <Button size="lg" className="w-40">Login</Button>
          </Link>
        </div>
        <div className="flex justify-center lg:justify-start">
          <Link href="/signup">
            <Button size="lg" variant="outline" className="w-40">Sign Up</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
