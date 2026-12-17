"use client";
import { useState } from "react";
export default function LoginPage(){const [email,setEmail]=useState("");return <main className="login-shell"><form className="login-card" onSubmit={(event)=>event.preventDefault()}><p>BLUSH LUXE</p><h1>Sign in</h1><label htmlFor="email">Email</label><input id="email" type="email" value={email} onChange={(event)=>setEmail(event.target.value)} required/><button type="submit">Continue</button></form></main>}
