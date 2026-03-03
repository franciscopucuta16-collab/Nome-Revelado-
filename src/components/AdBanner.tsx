import React, { useEffect, useRef } from 'react';

export default function AdBanner() {
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bannerRef.current) return;
    
    // Evita a duplicação do anúncio no React StrictMode
    if (bannerRef.current.querySelector('script')) return;

    // Cria o script de configuração
    const confScript = document.createElement('script');
    confScript.type = 'text/javascript';
    confScript.innerHTML = `atOptions = {
      'key' : 'd287079b2a00a39dbb20097ea1c7c6e4',
      'format' : 'iframe',
      'height' : 50,
      'width' : 320,
      'params' : {}
    };`;
    
    // Cria o script de invocação do anúncio
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://www.highperformanceformat.com/d287079b2a00a39dbb20097ea1c7c6e4/invoke.js';

    // Adiciona os scripts ao DOM dentro da div de referência
    bannerRef.current.appendChild(confScript);
    bannerRef.current.appendChild(script);
  }, []);

  return (
    <div className="flex justify-center items-center w-full my-4 min-h-[50px]">
      <div ref={bannerRef} className="w-[320px] h-[50px] flex justify-center items-center bg-slate-900/20 rounded-lg overflow-hidden" />
    </div>
  );
}
