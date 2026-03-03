import React, { useEffect } from 'react';

export default function MenuAd() {
  useEffect(() => {
    const containerId = 'container-6e630569d54b790176be66fd15ade0fd';
    const container = document.getElementById(containerId);
    
    // Injeta o script apenas se ele ainda não estiver dentro do container
    if (container && !container.querySelector('script')) {
      const script = document.createElement('script');
      script.async = true;
      script.dataset.cfasync = "false";
      script.src = "https://pl26659335.effectivegatecpm.com/6e630569d54b790176be66fd15ade0fd/invoke.js";
      container.appendChild(script);
    }
  }, []);

  return (
    <div className="w-full flex justify-center items-center min-h-[250px] bg-slate-950/50 rounded-xl overflow-hidden border border-white/5">
      <div id="container-6e630569d54b790176be66fd15ade0fd"></div>
    </div>
  );
}
