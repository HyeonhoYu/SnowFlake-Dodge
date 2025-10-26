
import React from 'react';
import { CAT_WIDTH, CAT_HEIGHT } from '../constants';

interface CatProps {
  x: number;
  y: number;
}

const Cat: React.FC<CatProps> = ({ x, y }) => {
  return (
    <div
      className="absolute"
      style={{
        left: x,
        top: y,
        width: CAT_WIDTH,
        height: CAT_HEIGHT,
      }}
    >
      <img
        src="https://picsum.photos/id/237/60/60" // Using a dog image from picsum as a placeholder for a "cute cat"
        alt="Cute Cat"
        className="w-full h-full object-cover rounded-full shadow-lg border-2 border-white"
      />
    </div>
  );
};

export default Cat;
