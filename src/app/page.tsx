import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center relative">
      <div className="space-y-6 max-w-xl">
        <h1 className="text-4xl font-semibold tracking-tight bg-gradient-to-bl from-brand to-cyan-300 bg-clip-text text-transparent">
          Club Asymmetric
        </h1>
        <p className="text-sm text-gray-400 leading-relaxed">
          Secure console for reviewing member applications, managing remarks,
          eligibility and verification status. Only authorized Google accounts may
          proceed.
        </p>
        <div className="flex flex-wrap gap-4 items-center justify-center">
          <a
            href="/login"
            className="px-6 py-3 rounded-md bg-brandAlt text-brand text-sm font-medium hover:shadow-brand-glow transition border border-white/10 hover:bg-white/10"
          >
            Enter Console
          </a>
          <a
            href="/applications"
            className="px-6 py-3 rounded-md bg-white/5 border border-white/10 text-sm font-medium hover:bg-white/10 transition"
          >
            View Applications
          </a>
        </div>
        <p className="text-[11px] text-gray-500">
          Unauthorized access attempts are monitored.
        </p>
      </div>
    </div>
  );
}
