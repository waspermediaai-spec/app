import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { MARKETING_PERSONAS, type PersonaKey } from "@shared/schema";
import humanCentricImg from "@assets/Screenshot 2025-07-21 at 20.58.04_1753127893014.png";
import growthMarketingImg from "@assets/Screenshot 2025-07-21 at 20.59.09_1753127953218.png";
import creativeThatSellsImg from "@assets/Screenshot 2025-07-21 at 21.00.02_1753128006134.png";
import hustleBrandVoiceImg from "@assets/Screenshot 2025-07-21 at 21.00.44_1753128047992.png";
import hamzaFirdousImg from "@assets/Screenshot 2025-07-18 at 16.40.28_1752853232218.png";

interface PersonaSelectorProps {
  onPersonaSelect: (persona: PersonaKey) => void;
  selectedPersona: PersonaKey | null;
}

export default function PersonaSelector({ onPersonaSelect, selectedPersona }: PersonaSelectorProps) {
  const personas = Object.entries(MARKETING_PERSONAS);

  return (
    <div className="mt-8">
      <h3 className="text-lg md:text-xl font-bold text-wasper-dark mb-4 text-center">Or Choose Your Marketing Expert</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3 md:gap-4">
        {personas.map(([key, persona]) => (
          <Card
            key={key}
            onClick={() => onPersonaSelect(key as PersonaKey)}
            className={`persona-card cursor-pointer p-2 sm:p-3 md:p-4 transition-all hover:border-wasper-gold ${
              selectedPersona === key ? 'border-wasper-gold bg-wasper-light' : 'border-gray-200'
            }`}
          >
            <img
              src={
                key === 'human-centric-strategy' ? humanCentricImg :
                key === 'growth-marketing' ? growthMarketingImg :
                key === 'creative-that-sells' ? creativeThatSellsImg :
                key === 'hustle-brand-voice' ? hustleBrandVoiceImg :
                key === 'hamza-firdous' ? hamzaFirdousImg :
                persona.imageUrl
              }
              alt={persona.name}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full mx-auto mb-2 object-cover"
            />
            <h4 className="font-semibold text-center text-xs sm:text-sm leading-tight">{persona.name}</h4>
            <p className="text-xs text-gray-600 text-center hidden sm:block mt-1">{persona.expertise}</p>
          </Card>
        ))}
      </div>
      
      {/* Disclaimer */}
      <div className="mt-4 mb-2 text-center">
        <p className="text-xs text-gray-500 italic max-w-none mx-auto">
          Use Wasper AI as your strategic partner — but apply it with your brand in mind.
        </p>
      </div>
    </div>
  );
}
