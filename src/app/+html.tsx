import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

const APP_TITLE = 'Table Counter';

/**
 * Web root HTML — Safari「加入主畫面」用 meta／icon（standalone、橫向由 app.json + manifest 負責）。
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />
        {/* Layout reference: 874×402 CSS pt (2622×1206 @3x), not 2556×1179 */}
        <meta name="theme-color" content="#000000" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content={APP_TITLE} />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <title>{APP_TITLE}</title>
        <ScrollViewStyleReset />
      </head>
      <body style={{ backgroundColor: '#000000', margin: 0 }}>{children}</body>
    </html>
  );
}
