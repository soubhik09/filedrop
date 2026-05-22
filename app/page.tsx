import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Upload, Link2, QrCode, Shield, Zap, Globe } from "lucide-react";

const features = [
  { icon: Upload, title: "Drag & Drop Upload", description: "Upload any file type up to 500MB with a simple drag and drop interface.", accent: "text-blue-400 bg-blue-500/10" },
  { icon: Link2, title: "Shareable Links", description: "Get instant shareable links for every file. No sign-up required to download.", accent: "text-cyan-400 bg-cyan-500/10" },
  { icon: QrCode, title: "QR Codes", description: "Generate QR codes for quick file sharing across devices.", accent: "text-teal-400 bg-teal-500/10" },
  { icon: Shield, title: "Secure Storage", description: "Files stored securely with user-level access control and row-level security.", accent: "text-emerald-400 bg-emerald-500/10" },
  { icon: Zap, title: "Lightning Fast", description: "Powered by edge networks for blazing fast uploads and downloads worldwide.", accent: "text-amber-400 bg-amber-500/10" },
  { icon: Globe, title: "Access Anywhere", description: "Your files are available from any device, anywhere in the world.", accent: "text-sky-400 bg-sky-500/10" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[500px] w-[600px] rounded-full bg-primary/5 blur-[150px]" />
        <div className="relative mx-auto max-w-4xl px-6 pb-20 pt-24 text-center">
          <div className="mb-5 inline-flex items-center rounded-full border border-border bg-card/50 px-3 py-1 text-xs text-muted-foreground">
            Free file transfer &middot; No sign-up required
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Transfer files{" "}
            <span className="text-primary">anywhere, instantly</span>
          </h1>
          <p className="mx-auto mb-8 max-w-lg text-muted-foreground">
            Upload files, get shareable links and QR codes. Fast, secure, and free cloud file transfer.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link href="/signup">
              <Button className="rounded-full px-6">Get Started</Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" className="rounded-full px-6">Sign In</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="mb-10 text-center">
          <h2 className="mb-2 text-xl font-semibold">Everything you need</h2>
          <p className="text-sm text-muted-foreground">Simple, powerful file sharing.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/20">
              <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${f.accent}`}>
                <f.icon className="h-4 w-4" />
              </div>
              <h3 className="mb-1 text-sm font-medium">{f.title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-6 pb-20 text-center">
        <h2 className="mb-2 text-xl font-semibold">Ready to start sharing?</h2>
        <p className="mb-5 text-sm text-muted-foreground">Create your free account in seconds.</p>
        <Link href="/signup">
          <Button className="rounded-full px-8">Get Started Free</Button>
        </Link>
      </section>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} FileDrop
      </footer>
    </div>
  );
}
