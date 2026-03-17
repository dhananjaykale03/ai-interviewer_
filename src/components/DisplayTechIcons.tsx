import { useEffect, useState } from "react";
import { getTechLogos } from "@/lib/utils";

interface Props {
  techStack: string[];
}

const DisplayTechIcons = ({ techStack }: Props) => {
  const [logos, setLogos] = useState<{ tech: string; url: string }[]>([]);

  useEffect(() => {
    getTechLogos(techStack).then(setLogos);
  }, [techStack]);

  return (
    <div className="flex flex-row gap-1">
      {logos.slice(0, 4).map(({ tech, url }) => (
        <div key={tech} className="relative group">
          <div className="w-8 h-8 rounded-full bg-dark-200 flex items-center justify-center p-1">
            {url ? (
              <img src={url} alt={tech} className="w-5 h-5 object-contain" />
            ) : (
              <span className="text-xs text-light-400">{tech[0]}</span>
            )}
          </div>
          <span className="absolute bottom-full mb-1 hidden group-hover:flex px-2 py-1 text-xs rounded-md shadow-md bg-dark-300 text-foreground whitespace-nowrap">
            {tech}
          </span>
        </div>
      ))}
      {techStack.length > 4 && (
        <div className="w-8 h-8 rounded-full bg-dark-200 flex items-center justify-center">
          <span className="text-xs text-light-400">+{techStack.length - 4}</span>
        </div>
      )}
    </div>
  );
};

export default DisplayTechIcons;
