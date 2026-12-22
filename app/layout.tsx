import "./globals.css";
export const metadata = { title: "Fit Studio DV – Gym Manager" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hr">
      <body>{children}</body>
    </html>
  );
}
