import "./globals.css";
import { AppShell } from "../components/AppShell";
import { SettingsProvider } from "../components/SettingsProvider";

export const metadata = {
  title: "Singinvoice — Customer & Invoice Management",
  description: "A simple customer and invoice management workspace",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SettingsProvider>
          <AppShell>{children}</AppShell>
        </SettingsProvider>
      </body>
    </html>
  );
}
