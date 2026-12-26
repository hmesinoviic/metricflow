import type {Metadata} from 'next';
import '@fontsource-variable/manrope';
import '@fontsource-variable/space-grotesk';
import './globals.css';
export const metadata:Metadata={title:'MetricFlow — Web analytics',description:'A privacy-minded website analytics dashboard.',robots:{index:false,follow:false}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}<script defer src="https://metricflow-self.vercel.app/metricflow.js" data-site="mf_227528793349c2e74c4ed21f7f5a469d"></script></body></html>}
