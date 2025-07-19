import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { MARKETING_PERSONAS, type PersonaKey } from "@shared/schema";
import sethGodinImg from "@assets/Screenshot 2025-07-17 at 20.32.42_1752780767450.png";
import neilPatelImg from "@assets/Screenshot 2025-07-17 at 20.35.37_1752780941594.png";
import davidOgilvyImg from "@assets/Screenshot 2025-07-17 at 20.36.19_1752780984650.png";
import garyVaynerchukImg from "@assets/Screenshot 2025-07-17 at 20.37.02_1752781027652.png";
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
                key === 'seth-godin' ? sethGodinImg :
                key === 'neil-patel' ? neilPatelImg :
                key === 'david-ogilvy' ? davidOgilvyImg :
                key === 'gary-vaynerchuk' ? garyVaynerchukImg :
                key === 'hamza-firdous' ? hamzaFirdousImg :
                persona.imageUrl
              }
              alt={persona.name}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full mx-auto mb-2 object-cover"
            />
            <h4 className="font-semibold text-center text-xs sm:text-sm leading-tight">{persona.name}</h4>
            <p className="text-xs text-gray-600 text-center hidden sm:block mt-1">{persona.expertise}</p>
            {key === 'hamza-firdous' && 'quote' in persona && (
              <div className="mt-2 p-2 bg-wasper-light rounded text-xs text-center border-l-2 border-wasper-gold hidden md:block">
                <p className="italic text-wasper-dark font-medium">"{persona.quote}"</p>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
