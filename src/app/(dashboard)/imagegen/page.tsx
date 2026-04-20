"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { generateImageFromPrompt, GenerateImageFromPromptInput } from "@/ai/flows/generate-image-from-prompt";
import { saveGeneratedImageToStorage } from "@/ai/flows/save-generated-image-to-storage";
import { NeonSpinner } from "@/components/galactic/NeonSpinner";
import { HardDrive, Download, Sparkles, Layout, Maximize2, Square, Monitor, Smartphone } from "lucide-react";
import { auth, db, storage } from "@/lib/firebase";
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";

export default function ImageGenPage() {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState<any>("Photorealistic");
  const [aspectRatio, setAspectRatio] = useState<any>("1:1");
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (!auth.currentUser) return;
    const userId = auth.currentUser.uid;
    const q = query(collection(db, "users", userId, "generatedImages"), orderBy("createdAt", "desc"), limit(12));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({ variant: "destructive", title: "Missing Data", description: "Please enter a descriptive prompt." });
      return;
    }

    setIsGenerating(true);
    setGeneratedImageUrl(null);
    try {
      const result = await generateImageFromPrompt({ prompt, style, aspectRatio });
      setGeneratedImageUrl(result.imageUrl);
      
      // Auto-save metadata to firestore history
      if (auth.currentUser) {
        await addDoc(collection(db, "users", auth.currentUser.uid, "generatedImages"), {
          prompt,
          style,
          aspectRatio,
          imageUrl: result.imageUrl,
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Synthesis Error", description: "Quantum entanglement failed to materialize the image." });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToStorage = async () => {
    if (!generatedImageUrl) return;
    setIsSaving(true);
    try {
      await saveGeneratedImageToStorage({
        imageDataUri: generatedImageUrl,
        prompt,
        style,
        aspectRatio
      });
      toast({ title: "Success", description: "Image manifest archived to galactic vault." });
    } catch (error) {
      toast({ variant: "destructive", title: "Vault Error", description: "Failed to secure image in storage." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImageUrl) return;
    const link = document.createElement("a");
    link.href = generatedImageUrl;
    link.download = `genai-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* Controls Section */}
      <section className="glass p-8 space-y-8 border-t-2 border-galactic-violet/30">
        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="text-galactic-violet w-6 h-6" />
          <h2 className="font-headline text-xl tracking-widest text-white uppercase">VISUAL SYNTHESIZER</h2>
        </div>

        <div className="space-y-4">
          <label className="font-headline text-[10px] text-galactic-violet tracking-[0.2em] uppercase">IMAGE PROMPT</label>
          <Textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A cybernetic nebula city with electric cyan waterfalls..."
            className="bg-white/5 border-galactic-violet/20 focus:border-galactic-violet focus:ring-galactic-violet/50 text-white font-body min-h-[120px] text-lg rounded-xl"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <label className="font-headline text-[10px] text-galactic-violet tracking-[0.2em] uppercase">ARTISTIC STYLE</label>
            <Select value={style} onValueChange={setStyle}>
              <SelectTrigger className="bg-white/5 border-galactic-violet/20 text-white font-body h-12 rounded-xl">
                <SelectValue placeholder="Select Style" />
              </SelectTrigger>
              <SelectContent className="glass-dark border-galactic-violet/20">
                {['Photorealistic', 'Anime', 'Oil Painting', 'Pixel Art', 'Cyberpunk', 'Abstract'].map(s => (
                  <SelectItem key={s} value={s} className="text-white hover:bg-galactic-violet/20">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4">
            <label className="font-headline text-[10px] text-galactic-violet tracking-[0.2em] uppercase">ASPECT RATIO</label>
            <div className="flex gap-4">
              {[
                { label: "1:1", val: "1:1", icon: Square },
                { label: "16:9", val: "16:9", icon: Monitor },
                { label: "9:16", val: "9:16", icon: Smartphone },
              ].map((ratio) => (
                <Button
                  key={ratio.val}
                  variant="outline"
                  onClick={() => setAspectRatio(ratio.val)}
                  className={`flex-1 h-12 rounded-xl border-galactic-violet/20 font-headline text-[10px] tracking-widest 
                    ${aspectRatio === ratio.val ? 'bg-galactic-violet text-white neon-text-violet border-galactic-violet' : 'text-white/40 hover:text-white'}`}
                >
                  <ratio.icon className="w-4 h-4 mr-2" />
                  {ratio.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <Button 
          onClick={handleGenerate} 
          disabled={isGenerating}
          className="w-full h-14 bg-gradient-to-r from-galactic-violet to-galactic-magenta text-white font-headline text-lg tracking-[0.2em] rounded-xl hover:scale-[1.02] transition-transform duration-300 shadow-lg shadow-galactic-violet/20"
        >
          {isGenerating ? "SYNTHESIZING..." : "MANIFEST IMAGE"}
        </Button>
      </section>

      {/* Result Section */}
      <section className="min-h-[400px] flex items-center justify-center relative">
        {isGenerating && (
          <div className="glass p-12 flex flex-col items-center gap-6 animate-pulse">
            <NeonSpinner size="lg" />
            <p className="font-headline text-galactic-cyan text-sm tracking-[0.2em] animate-pulse">Generating your universe...</p>
          </div>
        )}

        {generatedImageUrl && (
          <div className="w-full space-y-6 animate-in zoom-in-95 fade-in duration-500">
            <div className="glass p-2 relative group overflow-hidden rounded-2xl border-2 border-galactic-cyan/30 shadow-2xl shadow-galactic-cyan/10">
              <img src={generatedImageUrl} alt="Generated" className="w-full h-auto rounded-xl" />
              <div className="absolute inset-0 bg-gradient-to-t from-galactic-space/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-8 gap-4">
                <Button onClick={handleDownload} className="bg-galactic-cyan text-galactic-space font-headline text-xs tracking-widest h-12 flex-1">
                  <Download className="w-4 h-4 mr-2" />
                  DOWNLOAD
                </Button>
                <Button onClick={handleSaveToStorage} disabled={isSaving} className="bg-white/10 text-white font-headline text-xs tracking-widest h-12 flex-1 backdrop-blur-md hover:bg-white/20">
                  <HardDrive className="w-4 h-4 mr-2" />
                  {isSaving ? "SAVING..." : "SAVE TO VAULT"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {!isGenerating && !generatedImageUrl && (
          <div className="text-center space-y-4 opacity-30">
            <Maximize2 className="w-20 h-20 text-white mx-auto" />
            <p className="font-headline text-sm tracking-[0.3em] uppercase">Visual Buffer Empty</p>
          </div>
        )}
      </section>

      {/* History Grid */}
      {history.length > 0 && (
        <section className="space-y-8">
          <div className="flex items-center gap-3">
            <Layout className="text-galactic-magenta w-6 h-6" />
            <h2 className="font-headline text-xl tracking-widest text-white uppercase">PREVIOUS MANIFESTATIONS</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {history.map((item) => (
              <Card key={item.id} className="glass group overflow-hidden border-galactic-magenta/20 hover:border-galactic-magenta/50 transition-colors p-2">
                <div className="relative aspect-square overflow-hidden rounded-lg">
                  <img src={item.imageUrl} alt={item.prompt} className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-galactic-space/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4 text-[10px]">
                    <p className="text-white line-clamp-2 mb-2 font-body italic">"{item.prompt}"</p>
                    <div className="flex justify-between items-center text-galactic-magenta font-headline tracking-tighter">
                      <span>{item.style}</span>
                      <span>{item.aspectRatio}</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
