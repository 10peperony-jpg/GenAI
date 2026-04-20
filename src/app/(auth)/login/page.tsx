"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Starfield } from "@/components/galactic/Starfield";
import { NebulaBlobs } from "@/components/galactic/NebulaBlobs";
import { useToast } from "@/hooks/use-toast";
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { Chrome } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/dashboard/chat");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Authentication Failed",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      router.push("/dashboard/chat");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Google Sign-In Error",
        description: error.message,
      });
    }
  };

  return (
    <main className="min-h-screen relative flex items-center justify-center p-4">
      <Starfield />
      <NebulaBlobs />
      
      <div className="glass p-8 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center mb-8">
          <Link href="/" className="font-headline text-3xl neon-text-cyan">GenAI</Link>
          <p className="text-white/60 font-body text-lg mt-2 uppercase tracking-tighter">Access Terminal</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="font-headline text-xs text-galactic-cyan tracking-widest">EMAIL ADDRESS</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-white/5 border-galactic-cyan/20 focus:border-galactic-cyan focus:ring-galactic-cyan/50 text-white font-body"
              placeholder="commander@genai.universe"
              required
            />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="password" className="font-headline text-xs text-galactic-cyan tracking-widest">PASSWORD</Label>
              <Link href="#" className="text-[10px] text-galactic-cyan/60 hover:text-galactic-cyan font-headline tracking-tighter">FORGOT?</Link>
            </div>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-white/5 border-galactic-cyan/20 focus:border-galactic-cyan focus:ring-galactic-cyan/50 text-white font-body"
              required
            />
          </div>

          <Button type="submit" className="w-full bg-galactic-cyan text-galactic-space hover:bg-white font-headline font-bold h-12" disabled={isLoading}>
            {isLoading ? "AUTHORIZING..." : "INITIALIZE LOGIN"}
          </Button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/10" /></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-transparent px-2 text-white/40 font-headline">OR</span></div>
        </div>

        <Button
          onClick={handleGoogleSignIn}
          variant="outline"
          className="w-full border-galactic-cyan/30 text-white hover:bg-galactic-cyan/10 font-headline h-12 flex items-center justify-center gap-2"
        >
          <Chrome className="w-4 h-4 text-galactic-cyan" />
          CONTINUE WITH GOOGLE
        </Button>

        <p className="text-center mt-8 text-white/60 font-body">
          New Explorer? <Link href="/signup" className="text-galactic-cyan hover:underline font-headline text-xs tracking-tighter">CREATE ACCOUNT</Link>
        </p>
      </div>
    </main>
  );
}
