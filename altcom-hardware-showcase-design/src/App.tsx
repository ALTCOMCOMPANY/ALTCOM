import { Nav } from "@/components/Nav";
import { SpaceBackdrop } from "@/components/SpaceBackdrop";
import { Hero } from "@/sections/Hero";
import { Chassis } from "@/sections/Chassis";
import { Subsystems } from "@/sections/Subsystems";
import { OSPreview } from "@/sections/OSPreview";
import { Engineering } from "@/sections/Engineering";
import { Footer } from "@/sections/Footer";

export default function App() {
  return (
    <div className="relative min-h-screen bg-void text-starlight">
      <SpaceBackdrop />
      <div className="grain" aria-hidden />
      <Nav />
      <main className="relative z-10">
        <Hero />
        <Chassis />
        <Subsystems />
        <OSPreview />
        <Engineering />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
