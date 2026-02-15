import React from 'react';

export const Background: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 w-full h-full overflow-hidden bg-islamic-light pointer-events-none">
      
      {/* 1. Subtle Moving Geometric Pattern (Background) */}
      <div className="absolute inset-0 opacity-[0.04] animate-[spin_240s_linear_infinite]" 
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l15 30-15 30L0 30z' fill='%231A2E26' fill-rule='evenodd'/%3E%3C/svg%3E")`,
             backgroundSize: '80px 80px'
           }}>
      </div>
      
      {/* Soft Vignette/Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-transparent to-white/90 z-0"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-white/60 via-transparent to-white/60 z-0"></div>

      {/* 2. Central Rotating Mandala (Rub el Hizb style) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vmin] h-[80vmin] opacity-10 animate-spin-slow z-0">
         <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-islamic-gold fill-none stroke-current">
            <g transform="translate(200 200)">
               {/* Outer Squares */}
               <rect x="-100" y="-100" width="200" height="200" transform="rotate(0)" strokeWidth="2"/>
               <rect x="-100" y="-100" width="200" height="200" transform="rotate(45)" strokeWidth="2"/>
               
               {/* Inner decorative circles and squares */}
               <circle r="80" strokeWidth="1" opacity="0.7"/>
               <circle r="60" strokeWidth="1" opacity="0.5"/>
               <rect x="-50" y="-50" width="100" height="100" transform="rotate(22.5)" strokeWidth="1"/>
               <rect x="-50" y="-50" width="100" height="100" transform="rotate(67.5)" strokeWidth="1"/>
               
               {/* Center piece */}
               <circle r="20" fill="currentColor" opacity="0.2" stroke="none"/>
            </g>
         </svg>
      </div>

      {/* 3. Larger Counter-Rotating Geometric Ring */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vmin] h-[120vmin] opacity-5 animate-spin-reverse-slow z-0">
          <svg viewBox="0 0 600 600" className="w-full h-full text-islamic-dark fill-current">
             <g transform="translate(300 300)">
                <circle r="290" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="10 10"/>
                {/* Decorative points around the circle */}
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <g key={deg} transform={`rotate(${deg}) translate(0, -250)`}>
                        <path d="M0 0 L10 20 L0 40 L-10 20 Z" opacity="0.5"/>
                    </g>
                ))}
             </g>
          </svg>
      </div>

       {/* 4. Floating Stars/Geometry */}
       <div className="absolute top-[10%] left-[10%] w-20 h-20 text-islamic-gold opacity-15 animate-float">
          <svg viewBox="0 0 100 100" fill="currentColor">
             <path d="M50 0 L65 35 L100 50 L65 65 L50 100 L35 65 L0 50 L35 35 Z" />
          </svg>
       </div>
       
       <div className="absolute bottom-[15%] right-[10%] w-32 h-32 text-islamic-dark opacity-10 animate-float" style={{animationDelay: '-2s'}}>
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="25" y="25" width="50" height="50" transform="rotate(45 50 50)" />
              <rect x="25" y="25" width="50" height="50" transform="rotate(0 50 50)" />
          </svg>
       </div>

       <div className="absolute top-[20%] right-[20%] w-16 h-16 text-islamic-accent opacity-10 animate-float" style={{animationDelay: '-4s'}}>
           <svg viewBox="0 0 100 100" fill="currentColor">
             <circle cx="50" cy="50" r="40" />
           </svg>
       </div>

    </div>
  );
};