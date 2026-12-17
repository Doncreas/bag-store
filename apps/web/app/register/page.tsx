"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button, Input } from "@blush/ui";
import { Navbar } from "@/components/Navbar";

export default function RegisterPage() {
  const t = useTranslations("auth");
  const [email,setEmail]=useState("");
  const [message,setMessage]=useState("");
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase=createClient();
    if (!supabase) { setMessage("Configure Supabase to enable registration."); return; }
    const {error}=await supabase.auth.signInWithOtp({email});
    setMessage(error?.message ?? "Check your email for a registration link.");
  }
  return (<><Navbar/><main className="auth-page"><form onSubmit={submit} className="auth-card"><p className="eyebrow">Blush Luxe</p><h1>{t("register")}</h1><label htmlFor="email">{t("email")}</label><Input id="email" type="email" required value={email} onChange={(e)=>setEmail(e.target.value)}/><label htmlFor="phone">{t("phone")}</label><Input id="phone" type="tel" placeholder="+255"/><Button type="submit">{t("continue")}</Button>{message && <p role="status">{message}</p>}</form></main></>);
}
