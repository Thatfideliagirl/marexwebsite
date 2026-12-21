import type { Metadata } from "next";
import Image from "next/image";
import { WelcomeForm } from "./WelcomeForm";
import logoDark from "../../../../public/brand/marex-logo.png";

export const metadata: Metadata = { title: "Set your password" };

export default function Welcome() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-6 py-14">
      <div className="w-full max-w-[400px]">
        <Image src={logoDark} alt="MAREX" className="mb-10 h-auto w-44" sizes="176px" />
        <h1 className="text-[2rem] font-semibold">Set your password</h1>
        <p className="mt-2 text-slate">You&apos;ll use it with your email to sign in to the MAREX admin.</p>
        <WelcomeForm />
      </div>
    </div>
  );
}
