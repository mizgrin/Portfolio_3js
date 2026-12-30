import React from 'react';
import { BallCanvas } from './canvas';
import { SectionWrapper } from '../hoc';
import { technologies } from '../constants';

const Tech = () => {
  return (
    <div className='flex flex-row flex-wrap justify-center gap-10 mt-20'>
      {technologies.map(technology => (
        <div className='w-28 h-28 flex flex-col items-center justify-center' key={technology.name}>
          <BallCanvas icon={technology.icon} name={technology.name} />
          <p className='text-center text-white mt-2 text-sm'>{technology.name}</p>
        </div> 
      ))}
    </div>
  )
}

export default SectionWrapper(Tech, "");