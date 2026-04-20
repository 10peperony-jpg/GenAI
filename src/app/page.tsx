import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Starfield } from "@/components/galactic/Starfield";
import { NeonGrid } from "@/components/galactic/NeonGrid";
import { ShootingStar } from "@/components/galactic/ShootingStar";
import { NebulaBlobs } from "@/components/galactic/NebulaBlobs";
import { MessageSquare, Image as ImageIcon, HardDrive, ArrowRight } from "lucide-react";

export default function Home() {
  const features = [
    {
      title: "AI Chat",
      description: "Engage with advanced neural networks in a futuristic terminal interface.",
      icon: MessageSquare,
      color: "border-galactic-cyan/30",
    },
    {
      title: "Image Generation",
      description: "Manifest your imagination through high-fidelity visual synthesis.",
      icon: ImageIcon,
      color: "border-galactic-violet/30",
    },
    {
      title: "Cloud Storage",
      description: "Secure your digital assets within the encrypted galactic vault.",
      icon: HardDrive,
      color: "border-galactic-magenta/30",
    },
  ];

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      <Starfield />
      <NebulaBlobs />
      <NeonGrid />
      <ShootingStar />

      {/* Hero Content */}
      <div className="relative z-20 container mx-auto px-4 text-center max-w-5xl">
        <h1 className="font-headline text-6xl md:text-8xl mb-4 tracking-tighter neon-text-cyan animate-in fade-in slide-in-from-bottom-8 duration-700">
          GenAI
        </h1>
        <p className="font-body text-xl md:text-2xl text-galactic-cyan/80 mb-12 tracking-widest uppercase animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
          The Universe of Artificial Intelligence
        </p>

        <div className="flex flex-col sm:flex-row gap-6 justify-center mb-24 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
          <Button asChild size="lg" className="h-14 px-8 bg-galactic-cyan text-galactic-space hover:bg-white transition-all duration-300 font-headline font-bold text-lg group">
            <Link href="/signup">
              GET STARTED
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-14 px-8 border-galactic-cyan/50 text-galactic-cyan hover:bg-galactic-cyan/10 transition-all duration-300 font-headline font-bold text-lg">
            <Link href="/login">SIGN IN</Link>
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className={`glass p-8 hover:translate-y-[-8px] transition-all duration-500 group border-t-2 ${feature.color}`}
            >
              <feature.icon className="w-12 h-12 mb-6 text-galactic-cyan group-hover:scale-110 transition-transform duration-300" />
              <h3 className="font-headline text-xl mb-4 text-white group-hover:text-galactic-cyan transition-colors">
                {feature.title}
              </h3>
              <p className="text-white/60 leading-relaxed font-body text-lg">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <footer className="absolute bottom-8 text-white/40 font-body text-sm tracking-widest uppercase">
        © 2025 GenAI Systems • Powered by Deep Space Intelligence
      </footer>
    </main>
  );
}
