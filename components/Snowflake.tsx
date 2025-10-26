
import React from 'react';
import { SnowflakeType } from '../types';

interface SnowflakeProps {
  snowflake: SnowflakeType;
}

const Snowflake: React.FC<SnowflakeProps> = ({ snowflake }) => {
  return (
    <div
      className="absolute bg-white rounded-full opacity-80 shadow-md animate-pulse"
      style={{
        left: snowflake.x,
        top: snowflake.y,
        width: snowflake.size,
        height: snowflake.size,
      }}
    ></div>
  );
};

export default Snowflake;
