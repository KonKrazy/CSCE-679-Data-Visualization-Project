import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Intra-Country Disparity Divergence Tool",
  description: "Explore sub-national development gaps over time.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeScript = `(function(){var t='dark',s=null;try{s=localStorage.getItem('theme')}catch(e){}if(s==='light'||s==='dark')t=s;else if(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches)t='light';document.documentElement.classList.toggle('dark',t==='dark');document.documentElement.dataset.theme=t})()`;
  return <html lang="en" className="dark" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head><body>{children}</body></html>;
}
