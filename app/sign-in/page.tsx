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
import { useSignIn } from "@clerk/nextjs"
import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import toast, { Toaster } from 'react-hot-toast';

export default function SignIn() {
  const { signIn, isLoaded, setActive } = useSignIn();
  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const router = useRouter();
  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoaded) {
      return;
    }
    setLoading(true);
    try {
      console.log(emailAddress, password);
      const result = await signIn.create({
        strategy: "password",
        identifier: emailAddress,
        password,
      });
      setStatus(result.status as string);
      const { supportedSecondFactors } = result;
      console.log(supportedSecondFactors);
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        toast.success("Login successful!");
        router.push("/dashboard");
      } else if (result.status === "needs_second_factor") {
        setIsVerifying(true);
        await signIn.prepareSecondFactor({
          strategy: "email_code",
        })
      } else {
        toast.error("Login failed!");
      }
    } catch (error: any) {
      console.log(JSON.stringify(error, null, 2));
      toast.error(error.errors[0].message);
    } finally {
      setLoading(false);
    }
  }

  const verifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) {
      return;
    }
    setLoading(true);
    try {
      const result = await signIn.attemptSecondFactor({
        strategy: "email_code",
        code,
      });
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        toast.success("Login successful!");
        router.push("/dashboard");
      }
    } catch (error: any) {
      console.log(JSON.stringify(error, null, 2));
      toast.error(error.errors[0].message);
    } finally {
      setLoading(false);
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Toaster />
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
          <CardAction>
            <Link href="/sign-up">
              <Button variant="link">Sign Up</Button>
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
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                </div>
                <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />

                {isVerifying && <div className="otpzone grid gap-2">
                  <div className="flex items-center">
                    <Label htmlFor="otp">Enter OTP</Label>
                  </div>
                  <Input id="otp" type="text" required value={code} onChange={(e) => setCode(e.target.value)} />
                </div>
                }
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          {!isVerifying ?
            <Button type="submit" className="w-full" onClick={handleSignIn} disabled={loading}>
              sign in
            </Button>
            :
            <Button type="submit" className="w-full" onClick={verifyOTP} disabled={loading}>
              submit OTP
            </Button>
          }
        </CardFooter>
      </Card>
    </div>
  )
}
