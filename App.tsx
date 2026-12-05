import React, { useState, useEffect } from 'react';
import HeroSection from './components/HeroSection';
import VillaShowcaseSection from './components/VillaShowcaseSection';
import ProblemSection from './components/ProblemSection';
import InstructorSection from './components/InstructorSection';
import OfferSection from './components/OfferSection';
import CurriculumSection from './components/CurriculumSection';
import AiAgentSection, {
  DEFAULT_COURSE_SKILLS,
  STORAGE_KEY,
} from './components/AiAgentSection';
import AiWorkforceSection from './components/AiWorkforceSection';
import FinalCtaSection from './components/FinalCtaSection';
import Footer from './components/Footer';
import type { AgentSkill } from './shared/workforce';

const App: React.FC = () => {
  const [skills, setSkills] = useState<AgentSkill[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AgentSkill[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_COURSE_SKILLS;
  });

  const [workforceGoal, setWorkforceGoal] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
    } catch {
      // Ignore quota exceeded errors
    }
  }, [skills]);

  return (
    <div className="bg-[#0A0A1A] text-[#E0E0E0] font-inter">
      <main>
        <HeroSection />
        <VillaShowcaseSection onLaunchAiCampaign={setWorkforceGoal} />
        <ProblemSection />
        <InstructorSection />
        <OfferSection />
        <CurriculumSection />
        <AiAgentSection skills={skills} onSkillsChange={setSkills} />
        <AiWorkforceSection skills={skills} externalGoal={workforceGoal} />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
};

export default App;