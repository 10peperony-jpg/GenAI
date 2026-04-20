"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { auth, db, storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { collection, query, orderBy, onSnapshot, addDoc, doc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { HardDrive, Upload, File, FileText, FileImage, Download, Trash2, Search, X } from "lucide-react";
import { format } from "date-fns";

export default function StoragePage() {
  const [files, setFiles] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!auth.currentUser) return;
    const userId = auth.currentUser.uid;
    const q = query(collection(db, "users", userId, "files"), orderBy("uploadedAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setFiles(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, []);

  const handleUpload = async (file: File) => {
    if (!auth.currentUser) return;
    setIsUploading(true);
    const userId = auth.currentUser.uid;
    const fileRef = ref(storage, `users/${userId}/uploads/${Date.now()}_${file.name}`);

    try {
      const snapshot = await uploadBytes(fileRef, file);
      const url = await getDownloadURL(snapshot.ref);

      await addDoc(collection(db, "users", userId, "files"), {
        name: file.name,
        size: file.size,
        type: file.type,
        url: url,
        storagePath: snapshot.ref.fullPath,
        uploadedAt: serverTimestamp(),
      });

      toast({ title: "Upload Success", description: `${file.name} securely archived.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Upload Failed", description: "Encryption protocol error." });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (file: any) => {
    if (!confirm("Confirm deletion of this record?")) return;
    try {
      await deleteObject(ref(storage, file.storagePath));
      await deleteDoc(doc(db, "users", auth.currentUser!.uid, "files", file.id));
      toast({ title: "Deleted", description: "File data purged from system." });
    } catch (error) {
      toast({ variant: "destructive", title: "Delete Failed", description: "Could not remove object from vault." });
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return <FileImage className="w-8 h-8 text-galactic-cyan" />;
    if (type.includes("pdf")) return <FileText className="w-8 h-8 text-galactic-violet" />;
    return <File className="w-8 h-8 text-white/40" />;
  };

  const filteredFiles = files.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
  const totalSize = files.reduce((acc, f) => acc + f.size, 0);
  const sizeLimit = 5 * 1024 * 1024 * 1024; // 5GB
  const usedPercent = (totalSize / sizeLimit) * 100;

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* Storage Header */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 glass p-8 flex flex-col justify-center gap-6">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-xl text-white tracking-widest uppercase flex items-center gap-3">
              <HardDrive className="text-galactic-cyan" />
              ENCRYPTED VAULT
            </h2>
            <span className="font-headline text-[10px] text-galactic-cyan tracking-widest">
              {Math.round(totalSize / 1024 / 1024)}MB / 5GB
            </span>
          </div>
          <Progress value={usedPercent} className="h-2 bg-white/5" />
          <p className="font-body text-white/40 text-sm">Storage consumption is monitored by deep space protocols.</p>
        </div>
        
        <div 
          className={`glass p-8 flex flex-col items-center justify-center border-dashed border-2 transition-all duration-300
            ${dragActive ? 'border-galactic-cyan bg-galactic-cyan/5' : 'border-galactic-cyan/20 hover:border-galactic-cyan/50'}`}
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => { e.preventDefault(); setDragActive(false); if (e.dataTransfer.files[0]) handleUpload(e.dataTransfer.files[0]); }}
        >
          <Upload className={`w-12 h-12 mb-4 transition-transform ${isUploading ? 'animate-bounce' : ''} text-galactic-cyan`} />
          <label className="cursor-pointer text-center">
            <input 
              type="file" 
              className="hidden" 
              onChange={(e) => { if (e.target.files?.[0]) handleUpload(e.target.files[0]); }}
            />
            <span className="font-headline text-xs text-white tracking-widest hover:text-galactic-cyan">UPLOAD ARTIFACT</span>
          </label>
        </div>
      </section>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search filenames..."
            className="bg-white/5 border-galactic-cyan/20 h-12 pl-12 rounded-xl text-white font-body"
          />
        </div>
      </div>

      {/* File Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredFiles.map((file) => (
          <div key={file.id} className="glass p-5 group relative border-t-2 border-transparent hover:border-galactic-cyan transition-all duration-500">
            <div className="flex items-start justify-between mb-4">
              {getFileIcon(file.type)}
              <div className="flex gap-2">
                <a href={file.url} download className="p-2 glass-dark rounded-lg text-white/40 hover:text-galactic-cyan">
                  <Download className="w-4 h-4" />
                </a>
                <button onClick={() => handleDelete(file)} className="p-2 glass-dark rounded-lg text-white/40 hover:text-galactic-magenta">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div>
              <h3 className="text-white font-body text-sm truncate mb-1" title={file.name}>{file.name}</h3>
              <div className="flex justify-between items-center text-[10px] text-white/40 font-headline tracking-tighter uppercase">
                <span>{Math.round(file.size / 1024)} KB</span>
                <span>{file.uploadedAt ? format(file.uploadedAt.toDate(), "MMM dd, yyyy") : "Processing..."}</span>
              </div>
            </div>
          </div>
        ))}

        {filteredFiles.length === 0 && !isUploading && (
          <div className="col-span-full py-20 text-center opacity-20">
            <File className="w-16 h-16 mx-auto mb-4" />
            <p className="font-headline text-sm tracking-widest">NO ARTIFACTS FOUND IN CACHE</p>
          </div>
        )}
      </div>
    </div>
  );
}
