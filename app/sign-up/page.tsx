"use client"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSignUp } from "@clerk/nextjs"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useState } from "react"
import toast, { Toaster } from 'react-hot-toast';
import { BackgroundLines } from "@/components/ui/background-lines";

export default function Signup() {
    const { isLoaded, signUp, setActive } = useSignUp();
    const [emailAddress, setEmailAddress] = useState("");
    const [password, setPassword] = useState("");
    const [pendingVerification, setPendingVerification] = useState(false);
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    if (!isLoaded) {
        return null
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        if (!isLoaded) {
            return;
        }
        setLoading(true);
        try {
            await signUp.create({
                emailAddress,
                password
            })
            await signUp.prepareEmailAddressVerification({
                strategy: "email_code"
            })
            setPendingVerification(true)

        } catch (error: any) {
            console.log(JSON.stringify(error, null, 2));
            setError(error.errors[0].message)
        } finally {
            setLoading(false);
        }
    }

    async function onPressVerify(e: React.FormEvent) {
        e.preventDefault();
        if (!isLoaded) {
            return;
        }
        setLoading(true);
        try {
            const completeSignup = await signUp.attemptEmailAddressVerification({ code })
            if (completeSignup.status !== "complete") {
                toast.error("Email verification code invalid!")
            }
            if (completeSignup.status === "complete") {
                await setActive({ session: completeSignup.createdSessionId })
                toast.success("Signup successful!");
                router.push("/dashboard");
            }

        } catch (error: any) {
            console.log(JSON.stringify(error, null, 2));
            setError(error.erros[0].message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <BackgroundLines className="flex fixed z-0 items-center justify-center w-full flex-col px-4 min-h-screen">
            <Toaster />
            {
                !pendingVerification ?
    
            <Card className="w-full max-w-sm relative z-10">
                <CardHeader>
                    <CardTitle>Sign up to your account</CardTitle>
                    <CardDescription>
                        Enter your email below to create to your account
                    </CardDescription>
                    <CardAction>
                        <Link href={"/sign-in"}>
                            <Button variant="link" className="cursor-pointer">Sign In</Button>
                        </Link>
                    </CardAction>
                </CardHeader>
                <CardContent>
                    <form>
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="m@example.com"
                                    required
                                    value={emailAddress}
                                    onChange={(e) => setEmailAddress(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2 relative">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                </div>
                                <Input id="password" type={showPassword ? "text" : "password"} required className="relative" value={password} onChange={(e) => setPassword(e.target.value)} />
                                {
                                    !showPassword ?
                                        <span className="absolute bottom-2 right-2 cursor-pointer" onClick={() => setShowPassword(true)}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-eye-icon lucide-eye"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></svg>
                                        </span>
                                        :
                                        <span className="absolute bottom-2 right-2 cursor-pointer" onClick={() => setShowPassword(false)}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-eye-off-icon lucide-eye-off"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" /><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" /><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" /><path d="m2 2 20 20" /></svg>
                                        </span>
                                }
                            </div>
                        </div>
                        <div id="clerk-captcha" data-cl-theme="dark" data-cl-size="flexible" data-cl-language="es-ES" />
                    </form>
                </CardContent>
                <CardFooter className="flex-col gap-2">
                    <Button type="submit" className="w-full cursor-pointer" onClick={submit} disabled={loading}>
                        Sign up
                    </Button>
                </CardFooter>
            </Card>
            :
            <Card className="w-full max-w-sm relative z-10">
                <Toaster />
                <CardHeader>
                    <CardTitle>Verify your account</CardTitle>
                    <CardDescription>
                        Enter the code sent to your email to verify your account
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form>
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="code">Code</Label>
                                <Input
                                    id="code"
                                    type="text"
                                    placeholder="123456"
                                    required
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                />
                            </div>
                        </div>
                    </form>
                </CardContent>
                <CardFooter className="flex-col gap-2">
                    <Button type="submit" className="w-full cursor-pointer" onClick={onPressVerify} disabled={loading}>
                        Verify
                    </Button>
                </CardFooter>
            </Card>
}
        </BackgroundLines>
    )
}
