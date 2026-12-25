import type {Metadata} from 'next';
import '@fontsource-variable/manrope';
import '@fontsource-variable/space-grotesk';
import './globals.css';
export const metadata:Metadata={title:'MetricFlow — Web analytics',description:'A privacy-minded website analytics dashboard.',robots:{index:false,follow:false}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
import Script from 'next/script';