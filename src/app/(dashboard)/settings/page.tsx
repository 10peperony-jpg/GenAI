"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { auth, db, storage } from "@/lib/firebase";
import { updateProfile, deleteUser } from "firebase/auth";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Settings, User, Key, ShieldAlert, Camera, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const [displayName, setDisplayName] = useState(auth.currentUser?.displayName || "");
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setIsUpdating(true);
    try {
      await updateProfile(auth.currentUser, { displayName });
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        displayName,
        "profile.displayName": displayName
      });
      toast({ title: "Updated", description: "Identity parameters redefined successfully." });
    } catch (error) {
      toast({ variant: "destructive", title: "Update Failed", description: "The core system rejected the changes." });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;

    try {
      const avatarRef = ref(storage, `users/${auth.currentUser.uid}/profile/avatar`);
      await uploadBytes(avatarRef, file);
      const url = await getDownloadURL(avatarRef);
      await updateProfile(auth.currentUser, { photoURL: url });
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        photoURL: url,
        "profile.photoURL": url
      });
      toast({ title: "Avatar Updated", description: "Visual identity synchronized across nexus." });
    } catch (error) {
      toast({ variant: "destructive", title: "Upload Error", description: "Failed to upload visual data." });
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm("This will permanently purge your data from the GenAI universe. Proceed?")) return;
    try {
      if (auth.currentUser) {
        await deleteDoc(doc(db, "users", auth.currentUser.uid));
        await deleteUser(auth.currentUser);
        router.push("/");
        toast({ title: "Purged", description: "Account and data successfully removed." });
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message || "Re-authentication required for this sensitive protocol." });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* Profile Section */}
      <section className="glass p-8 space-y-8 border-t-2 border-galactic-cyan/30">
        <div className="flex items-center gap-3">
          <User className="text-galactic-cyan w-6 h-6" />
          <h2 className="font-headline text-xl text-white tracking-widest uppercase">IDENTITY PROFILE</h2>
        </div>

        <div className="flex flex-col md:flex-row gap-12 items-center">
          <div className="relative">
            <Avatar className="h-32 w-32 border-2 border-galactic-cyan shadow-xl shadow-galactic-cyan/20">
              <AvatarImage src={auth.currentUser?.photoURL || ""} />
              <AvatarFallback className="bg-galactic-cyan/10 text-galactic-cyan font-headline text-4xl">
                {auth.currentUser?.displayName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <label className="absolute bottom-0 right-0 p-2 bg-galactic-cyan rounded-full cursor-pointer hover:scale-110 transition-transform shadow-lg">
              <Camera className="w-5 h-5 text-galactic-space" />
              <input type="file" className="hidden" onChange={handleAvatarUpload} />
            </label>
          </div>

          <form onSubmit={handleUpdateProfile} className="flex-1 space-y-6 w-full">
            <div className="space-y-2">
              <Label className="font-headline text-[10px] text-galactic-cyan tracking-widest uppercase">DISPLAY NAME</Label>
              <Input 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="bg-white/5 border-galactic-cyan/20 text-white font-body h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="font-headline text-[10px] text-galactic-cyan tracking-widest uppercase">PRIMARY EMAIL</Label>
              <Input 
                value={auth.currentUser?.email || ""} 
                disabled 
                className="bg-white/5 border-white/5 text-white/40 font-body h-12 rounded-xl"
              />
            </div>
            <Button disabled={isUpdating} className="bg-galactic-cyan text-galactic-space font-headline tracking-widest hover:bg-white h-12 px-8">
              {isUpdating ? "SYNCHRONIZING..." : "SAVE PARAMETERS"}
            </Button>
          </form>
        </div>
      </section>

      {/* Security Section */}
      <section className="glass p-8 space-y-8 border-t-2 border-galactic-violet/30">
        <div className="flex items-center gap-3">
          <Key className="text-galactic-violet w-6 h-6" />
          <h2 className="font-headline text-xl text-white tracking-widest uppercase">SYSTEM API ACCESS</h2>
        </div>
        <p className="font-body text-white/60 text-lg">
          API keys are currently managed by core GenAI protocols. Manual configuration is restricted in the public beta.
        </p>
      </section>

      {/* Danger Zone */}
      <section className="glass p-8 space-y-8 border-t-2 border-galactic-magenta/30">
        <div className="flex items-center gap-3 text-galactic-magenta">
          <ShieldAlert className="w-6 h-6" />
          <h2 className="font-headline text-xl tracking-widest uppercase">DESTRUCTIVE PROTOCOLS</h2>
        </div>
        <div className="p-6 bg-galactic-magenta/5 border border-galactic-magenta/20 rounded-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1">
            <h4 className="font-headline text-sm text-white uppercase tracking-wider">PURGE IDENTITY</h4>
            <p className="font-body text-white/40 text-sm">Once activated, your data will be permanently scattered across the void.</p>
          </div>
          <Button onClick={handleDeleteAccount} variant="destructive" className="bg-galactic-magenta hover:bg-white hover:text-galactic-magenta font-headline tracking-widest text-xs h-12 px-8">
            <Trash2 className="w-4 h-4 mr-2" />
            INITIALIZE PURGE
          </Button>
        </div>
      </section>
    </div>
  );
}
