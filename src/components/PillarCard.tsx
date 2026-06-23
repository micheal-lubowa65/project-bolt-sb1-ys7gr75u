import { ReactNode } from 'react';
import { TrendingUp } from 'lucide-react';
import Button from './Button';

interface PillarCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  impact: string[];
  onDonate: () => void;
  buttonText: string;
  backgroundImage?: string;
  backgroundPosition?: string;
}

export default function PillarCard({
  icon,
  title,
  description,
  impact,
  onDonate,
  buttonText,
  backgroundImage,
  backgroundPosition = 'center'
}: PillarCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-2xl h-full flex flex-col">
      <div
        className="relative h-52 overflow-hidden"
        style={
          backgroundImage
            ? {
                backgroundImage: `url(${backgroundImage})`,
                backgroundSize: 'cover',
                backgroundPosition: backgroundPosition
              }
            : {
                background: 'linear-gradient(to bottom right, rgb(0, 71, 171), rgb(0, 51, 128))'
              }
        }
      />

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center justify-center gap-3 mb-6 flex-nowrap min-w-0">
          <span className="flex-shrink-0 text-[#0047AB]">{icon}</span>
          <h3 className="text-2xl font-bold text-center whitespace-nowrap min-w-0 truncate text-[#0047AB]">{title}</h3>
        </div>
        <p className="text-gray-700 mb-6 leading-relaxed">{description}</p>

        <div className="bg-purple-50 rounded-lg p-4 mb-6 flex-1">
          <h4 className="font-semibold text-[#0047AB] mb-3">Impact So Far:</h4>
          <ul className="space-y-2">
            {impact.map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                <TrendingUp className="w-5 h-5 text-[#A855F7] flex-shrink-0 mt-0.5" />
                <span className="text-sm text-gray-700">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <Button onClick={onDonate} variant="primary" className="w-full">
          {buttonText}
        </Button>
      </div>
    </div>
  );
}
