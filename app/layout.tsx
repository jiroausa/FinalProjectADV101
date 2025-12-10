// app/layout.tsx
import './globals.css';

export const metadata = {
  title: 'Book Recipe Rating',
  description: 'CRUD app for recipes and ratings',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  );
}
