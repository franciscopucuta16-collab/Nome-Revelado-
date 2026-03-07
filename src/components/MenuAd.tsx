import React from 'react';

export default function MenuAd() {
  const iframeHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { margin: 0; display: flex; justify-content: center; align-items: center; background: transparent; overflow: hidden; }
        </style>
      </head>
      <body>
        <script async="async" data-cfasync="false" src="https://pl26659335.effectivegatecpm.com/6e630569d54b790176be66fd15ade0fd/invoke.js"></script>
        <div id="container-6e630569d54b790176be66fd15ade0fd"></div>
      </body>
    </html>
  `;

  return (
    <div className="w-full flex justify-center items-center min-h-[250px] bg-slate-950/50 rounded-xl overflow-hidden border border-white/5">
      <iframe
        title="Menu Ad"
        srcDoc={iframeHtml}
        width="100%"
        height="250"
        frameBorder="0"
        scrolling="no"
        className="bg-transparent"
      />
    </div>
  );
}
