import { Session } from './session';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Session />
        {children}
      </body>
    </html>
  );
}
