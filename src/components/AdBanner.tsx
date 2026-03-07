import React from 'react';

export default function AdBanner() {
  const iframeHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { margin: 0; display: flex; justify-content: center; align-items: center; background: transparent; overflow: hidden; }
        </style>
      </head>
      <body>
        <script type="text/javascript">
          atOptions = {
            'key' : 'd287079b2a00a39dbb20097ea1c7c6e4',
            'format' : 'iframe',
            'height' : 50,
            'width' : 320,
            'params' : {}
          };
        </script>
        <script type="text/javascript" src="https://www.highperformanceformat.com/d287079b2a00a39dbb20097ea1c7c6e4/invoke.js"></script>
      </body>
    </html>
  `;

  return (
    <div className="flex justify-center items-center w-full my-4 min-h-[50px]">
      <iframe
        title="Ad Banner"
        srcDoc={iframeHtml}
        width="320"
        height="50"
        frameBorder="0"
        scrolling="no"
        className="rounded-lg overflow-hidden bg-transparent"
      />
    </div>
  );
}
