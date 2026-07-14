import React from 'react';
import Marquee from 'react-fast-marquee';
import { Cpu, Code2, Layers, Network, Database, Boxes, Layout, Flame } from 'lucide-react';

interface TechItem {
  name: string;
  category: string;
  icon: React.ReactNode;
  color: string;
}

export const TechMarquee: React.FC = () => {
  // Safe default import resolver for hybrid CJS/ESM package formats
  const FastMarquee = (Marquee as any).default || Marquee;

  const row1: TechItem[] = [
    { name: 'Python', category: 'Backend/Model', icon: <Code2 className="w-4 h-4 text-amber-400" />, color: 'border-amber-500/20 text-amber-300' },
    { name: 'TensorFlow', category: 'Deep Learning', icon: <Network className="w-4 h-4 text-orange-500" />, color: 'border-orange-500/20 text-orange-300' },
    { name: 'EfficientNet-B5', category: 'CNN Model', icon: <Cpu className="w-4 h-4 text-cyan-400" />, color: 'border-cyan-500/20 text-cyan-300' },
    { name: 'OpenCV', category: 'Computer Vision', icon: <Layers className="w-4 h-4 text-blue-400" />, color: 'border-blue-500/20 text-blue-300' },
    { name: 'Grad-CAM', category: 'Explainability', icon: <Boxes className="w-4 h-4 text-purple-400" />, color: 'border-purple-500/20 text-purple-300' },
    { name: 'FastAPI', category: 'API Service', icon: <Flame className="w-4 h-4 text-teal-400" />, color: 'border-teal-500/20 text-teal-300' },
    { name: 'Docker', category: 'Containerization', icon: <Boxes className="w-4 h-4 text-blue-500" />, color: 'border-blue-500/20 text-blue-300' },
  ];

  const row2: TechItem[] = [
    { name: 'React', category: 'Frontend', icon: <Layout className="w-4 h-4 text-sky-400" />, color: 'border-sky-500/20 text-sky-300' },
    { name: 'TypeScript', category: 'Language', icon: <Code2 className="w-4 h-4 text-blue-400" />, color: 'border-blue-500/20 text-blue-300' },
    { name: 'Tailwind CSS', category: 'Styling', icon: <Layout className="w-4 h-4 text-teal-400" />, color: 'border-teal-500/20 text-teal-300' },
    { name: 'PostgreSQL', category: 'Database', icon: <Database className="w-4 h-4 text-sky-600" />, color: 'border-sky-600/20 text-sky-400' },
    { name: 'Framer Motion', category: 'Animations', icon: <Boxes className="w-4 h-4 text-pink-400" />, color: 'border-pink-500/20 text-pink-300' },
    { name: 'Lenis', category: 'Smooth Scroll', icon: <Cpu className="w-4 h-4 text-emerald-400" />, color: 'border-emerald-500/20 text-emerald-300' },
    { name: 'CLAHE', category: 'Preprocessing', icon: <Layers className="w-4 h-4 text-amber-500" />, color: 'border-amber-500/20 text-amber-400' },
  ];

  return (
    <section id="tech" className="py-20 relative overflow-hidden bg-brand-navy/10 border-y border-white/5">
      <div className="w-full max-w-6xl mx-auto px-6 mb-12 text-center md:text-left">
        <div className="max-w-xl">
          <h2 className="text-2xl md:text-3xl font-bold font-display text-brand-textPrimary mb-3">
            Engineered with Modern AI Stack
          </h2>
          <p className="text-brand-textSecondary text-sm">
            RetinaSight incorporates deep learning research pipelines and cloud architectures to assure robust processing speeds.
          </p>
        </div>
      </div>

      {/* Marquees */}
      <div className="flex flex-col gap-6 w-full">
        {/* Row 1: Left sliding */}
        <FastMarquee
          speed={40}
          direction="left"
          pauseOnHover={true}
          gradient={true}
          gradientColor="#F8FAFC"
          gradientWidth={100}
          className="py-1"
        >
          {row1.map((tech, idx) => (
            <div
              key={`row1-${idx}`}
              className={`flex items-center gap-2.5 px-5 py-2.5 mx-3 rounded-full glass border ${tech.color} backdrop-blur-md shadow-md transition-all duration-300 hover:scale-105 hover:bg-white/5 cursor-default`}
            >
              {tech.icon}
              <div className="flex flex-col items-start font-mono">
                <span className="text-xs font-bold text-brand-textPrimary">{tech.name}</span>
                <span className="text-[8px] text-brand-textSecondary tracking-wider uppercase">{tech.category}</span>
              </div>
            </div>
          ))}
        </FastMarquee>

        {/* Row 2: Right sliding */}
        <FastMarquee
          speed={35}
          direction="right"
          pauseOnHover={true}
          gradient={true}
          gradientColor="#F8FAFC"
          gradientWidth={100}
          className="py-1"
        >
          {row2.map((tech, idx) => (
            <div
              key={`row2-${idx}`}
              className={`flex items-center gap-2.5 px-5 py-2.5 mx-3 rounded-full glass border ${tech.color} backdrop-blur-md shadow-md transition-all duration-300 hover:scale-105 hover:bg-white/5 cursor-default`}
            >
              {tech.icon}
              <div className="flex flex-col items-start font-mono">
                <span className="text-xs font-bold text-brand-textPrimary">{tech.name}</span>
                <span className="text-[8px] text-brand-textSecondary tracking-wider uppercase">{tech.category}</span>
              </div>
            </div>
          ))}
        </FastMarquee>
      </div>
    </section>
  );
};
