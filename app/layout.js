import "./globals.css";

export const metadata = {
  title: "PROSTUTI — BCS Preparation",
  description: "Focused BCS exam practice, built for learners in Bangladesh.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
