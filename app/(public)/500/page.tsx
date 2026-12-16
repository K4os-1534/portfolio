import { PortfolioError } from "@/components/sections/portfolio-error";
export const metadata = { title: "Portfolio unavailable", robots: { index: false } };
export default function Page() {
  return <PortfolioError />;
}
