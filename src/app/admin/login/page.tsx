import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import logo from "../../../../public/brand/marex-logo-light.png";
import logoDark from "../../../../public/brand/marex-logo.png";
import photo from "../../../../public/media/hero-night.jpg";

export const metadata: Metadata = { title: "Sign in" };

export default function Login() {
  // ?denied=1 is added when a signed-in account is not on the team list.
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-brand lg:block">
        <Image src={photo} alt="" fill priority className="object-cover opacity-70" sizes="55vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand via-brand/40 to-brand/10" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Image src={logo} alt="MAREX" className="h-auto w-52" sizes="208px" />
          <div className="max-w-md text-white">
            <p className="font-display text-[2.4rem] font-semibold leading-[1.08] tracking-tight">Everything the website brings in, in one place.</p>
            <p className="mt-4 text-white/70">Enquiries, crew applications, news and the details visitors see.</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center bg-white px-6 py-14">
        <div className="w-full max-w-[380px]">
          <Image src={logoDark} alt="MAREX" className="mb-10 h-auto w-44 lg:hidden" sizes="176px" />
          <h1 className="text-[2rem] font-semibold">Sign in</h1>
          <p className="mt-2 text-slate">Use the email and password from your invite.</p>
          <Suspense><LoginForm /></Suspense>
          <p className="mt-10 text-xs leading-relaxed text-slate">For MAREX staff only. Forgot your password? Ask an owner to send you a new sign-in link from the Team page.</p>
        </div>
      </div>
    </div>
  );
}
