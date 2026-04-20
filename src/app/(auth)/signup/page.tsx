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
import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Chrome } from "lucide-react";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({ variant: "destructive", title: "Validation Error", description: "Passwords do not match." });
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      await updateProfile(user, { displayName: name });
      
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        displayName: name,
        email: user.email,
        createdAt: new Date().toISOString(),
        profile: {
          displayName: name,
          email: user.email,
          createdAt: new Date().toISOString(),
        }
      });

      router.push("/dashboard/chat");
    } catch (error: any) {
      toast({ variant: "destructive", title: "Signup Failed", description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        profile: {
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          createdAt: new Date().toISOString(),
        }
      }, { merge: true });

      router.push("/dashboard/chat");
    } catch (error: any) {
      toast({ variant: "destructive", title: "Google Sign-In Error", description: error.message });
    }
  };

  return (
    <main className="min-h-screen relative flex items-center justify-center p-4">
      <Starfield />
      <NebulaBlobs />
      
      <div className="glass p-8 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center mb-8">
          <Link href="/" className="font-headline text-3xl neon-text-cyan">GenAI</Link>
          <p className="text-white/60 font-body text-lg mt-2 uppercase tracking-tighter">Join the Frontier</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="space-y-1">
            <Label className="font-headline text-[10px] text-galactic-cyan tracking-widest">DISPLAY NAME</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="bg-white/5 border-galactic-cyan/20 text-white font-body" required />
          </div>
          <div className="space-y-1">
            <Label className="font-headline text-[10px] text-galactic-cyan tracking-widest">EMAIL ADDRESS</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-white/5 border-galactic-cyan/20 text-white font-body" required />
          </div>
          <div className="space-y-1">
            <Label className="font-headline text-[10px] text-galactic-cyan tracking-widest">PASSWORD</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="bg-white/5 border-galactic-cyan/20 text-white font-body" required />
          </div>
          <div className="space-y-1">
            <Label className="font-headline text-[10px] text-galactic-cyan tracking-widest">CONFIRM PASSWORD</Label>
            <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="bg-white/5 border-galactic-cyan/20 text-white font-body" required />
          </div>

          <Button type="submit" className="w-full bg-galactic-cyan text-galactic-space hover:bg-white font-headline font-bold h-12 mt-4" disabled={isLoading}>
            {isLoading ? "PROCESSING..." : "REGISTER EXPLORER"}
          </Button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/10" /></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-transparent px-2 text-white/40 font-headline">OR</span></div>
        </div>

        <Button onClick={handleGoogleSignIn} variant="outline" className="w-full border-galactic-cyan/30 text-white hover:bg-galactic-cyan/10 font-headline h-12 flex items-center justify-center gap-2">
          <Chrome className="w-4 h-4 text-galactic-cyan" />
          SIGN UP WITH GOOGLE
        </Button>

        <p className="text-center mt-6 text-white/60 font-body">
          Existing Voyager? <Link href="/login" className="text-galactic-cyan hover:underline font-headline text-xs tracking-tighter">INITIALIZE LOGIN</Link>
        </p>
      </div>
    </main>
  );
}
