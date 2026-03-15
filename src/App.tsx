import React, { useState } from 'react';

type Character = 'Jim' | 'Della';

interface ScaleData {
  leftLabel: string;
  rightLabel: string;
  slots: Character[][];
}

const initialScales: ScaleData[] = [
  { leftLabel: 'Selfish', rightLabel: 'Generous', slots: [[], [], [], [], []] },
  { leftLabel: 'Foolish', rightLabel: 'Wise', slots: [[], [], [], [], []] },
  { leftLabel: 'Poor Decisions', rightLabel: 'Good Decisions', slots: [[], [], [], [], []] },
];

const CharacterAvatar = ({ name, imageSrc }: { name: string, imageSrc: string }) => {
  const [error, setError] = useState(false);
  
  return (
    <div className="w-full h-full relative flex items-center justify-center bg-gray-100 text-gray-500 font-bold text-xl">
      {!error ? (
        <img 
          src={imageSrc} 
          alt={name} 
          className="absolute inset-0 w-full h-full object-cover"
          onError={() => setError(true)}
        />
      ) : (
        <span>{name}</span>
      )}
    </div>
  );
};

export default function App() {
  const [scales, setScales] = useState<ScaleData[]>(initialScales);

  const handleDragStart = (e: React.DragEvent, character: Character, sourceScaleIndex?: number, sourceSlotIndex?: number) => {
    e.dataTransfer.setData('character', character);
    if (sourceScaleIndex !== undefined && sourceSlotIndex !== undefined) {
      e.dataTransfer.setData('sourceScaleIndex', sourceScaleIndex.toString());
      e.dataTransfer.setData('sourceSlotIndex', sourceSlotIndex.toString());
    }
  };

  const handleDrop = (e: React.DragEvent, targetScaleIndex: number, targetSlotIndex: number) => {
    e.preventDefault();
    const character = e.dataTransfer.getData('character') as Character;
    const sourceScaleIndexStr = e.dataTransfer.getData('sourceScaleIndex');

    if (!character) return;

    setScales(prevScales => {
      const newScales = [...prevScales];
      
      // If moved from another scale, remove from that scale
      if (sourceScaleIndexStr) {
        const sScaleIdx = parseInt(sourceScaleIndexStr);
        if (sScaleIdx !== targetScaleIndex) {
           newScales[sScaleIdx] = {
             ...newScales[sScaleIdx],
             slots: newScales[sScaleIdx].slots.map(slot => slot.filter(c => c !== character))
           };
        }
      }

      // Remove character from any slot in the TARGET scale
      const targetScale = { ...newScales[targetScaleIndex] };
      targetScale.slots = targetScale.slots.map(slot => slot.filter(c => c !== character));
      
      // Add character to the specific target slot
      targetScale.slots[targetSlotIndex] = [...targetScale.slots[targetSlotIndex], character];
      
      newScales[targetScaleIndex] = targetScale;
      return newScales;
    });
  };

  const handleBankDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const character = e.dataTransfer.getData('character') as Character;
    const sourceScaleIndexStr = e.dataTransfer.getData('sourceScaleIndex');
    
    if (character && sourceScaleIndexStr) {
      const sScaleIdx = parseInt(sourceScaleIndexStr);
      setScales(prevScales => {
        const newScales = [...prevScales];
        const targetScale = { ...newScales[sScaleIdx] };
        targetScale.slots = targetScale.slots.map(slot => slot.filter(c => c !== character));
        newScales[sScaleIdx] = targetScale;
        return newScales;
      });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="min-h-screen bg-white text-black p-8 md:p-16 font-sans flex flex-col items-center selection:bg-gray-200">
      <div className="max-w-6xl w-full">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between mb-24 gap-12">
          
          {/* Characters Bank */}
          <div 
            className="flex gap-12 p-8 bg-white rounded-3xl shadow-sm border-2 border-dashed border-gray-200 relative"
            onDragOver={handleDragOver}
            onDrop={handleBankDrop}
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-4 text-sm font-bold text-gray-400 uppercase tracking-widest">
              Drag Characters
            </div>
            
            <div className="flex flex-col items-center gap-4">
              <div 
                draggable
                onDragStart={(e) => handleDragStart(e, 'Jim')}
                className="w-32 h-32 rounded-full overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-105 transition-transform shadow-md border-4 border-white"
                title="Drag Jim"
              >
                <CharacterAvatar name="Jim" imageSrc="/jim.png" />
              </div>
              <span className="text-3xl font-normal">Jim</span>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div 
                draggable
                onDragStart={(e) => handleDragStart(e, 'Della')}
                className="w-32 h-32 rounded-full overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-105 transition-transform shadow-md border-4 border-white"
                title="Drag Della"
              >
                <CharacterAvatar name="Della" imageSrc="/della.png" />
              </div>
              <span className="text-3xl font-normal">Della</span>
            </div>
          </div>

          {/* Title */}
          <div className="flex-1 flex items-center justify-center md:justify-end md:pt-12">
            <h1 className="text-3xl md:text-4xl font-bold max-w-2xl text-center md:text-right leading-tight">
              Where do they stand? Write Jim and Della on the scales based on their personality traits.
            </h1>
          </div>

        </div>

        {/* Scales Section */}
        <div className="flex flex-col gap-20">
          {scales.map((scale, scaleIdx) => (
            <div key={scaleIdx} className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-12">
              <div className="w-full md:w-56 text-center md:text-right text-4xl font-normal tracking-wide">
                {scale.leftLabel.split(' ').map((word, i, arr) => (
                  <React.Fragment key={i}>
                    {word}
                    {i < arr.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </div>
              
              <div className="flex-1 w-full flex justify-between gap-4 md:gap-8 px-4 md:px-12">
                {scale.slots.map((slot, slotIdx) => (
                  <div 
                    key={slotIdx}
                    className="relative flex-1 h-32 flex items-center justify-center group"
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, scaleIdx, slotIdx)}
                  >
                    {/* The Line */}
                    <div className="absolute bottom-8 left-0 right-0 h-1.5 bg-black rounded-full transition-colors group-hover:bg-gray-400"></div>
                    
                    {/* The Tokens */}
                    <div className="relative z-10 flex flex-col xl:flex-row gap-2 -mt-8">
                      {slot.map(char => (
                        <div
                          key={char}
                          draggable
                          onDragStart={(e) => handleDragStart(e, char, scaleIdx, slotIdx)}
                          className={`
                            cursor-grab active:cursor-grabbing 
                            w-16 h-16 md:w-20 md:h-20 rounded-full shadow-lg transition-transform hover:scale-110
                            border-4 bg-white overflow-hidden
                            ${char === 'Jim' ? 'border-[#1a73e8]' : 'border-[#d93025]'}
                          `}
                        >
                          <CharacterAvatar name={char} imageSrc={`/${char.toLowerCase()}.png`} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="w-full md:w-56 text-center md:text-left text-4xl font-normal tracking-wide">
                {scale.rightLabel.split(' ').map((word, i, arr) => (
                  <React.Fragment key={i}>
                    {word}
                    {i < arr.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Reset Button */}
        <div className="mt-24 flex justify-center">
          <button 
            onClick={() => setScales(initialScales)}
            className="px-8 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full font-medium text-lg transition-colors shadow-sm"
          >
            Reset Scales
          </button>
        </div>

      </div>
    </div>
  );
}
