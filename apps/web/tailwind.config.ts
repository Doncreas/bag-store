import type { Config } from "tailwindcss";
const colors = {
  ivory:{50:"#FFFDFC",100:"#FAF7F2",200:"#F5EFE6",300:"#ECE1D3",400:"#DFCDB9",500:"#D1B89F",600:"#B69A7C",700:"#927759",800:"#69533D",900:"#443526"},
  blush:{50:"#FEFBFA",100:"#FCF4F1",200:"#F8EAE6",300:"#F3E1DC",400:"#E9CCC3",500:"#DBB2A6",600:"#C18E7F",700:"#9B6B5F",800:"#725044",900:"#4C352E"},
  espresso:{50:"#F7F4F2",100:"#ECE5E1",200:"#D5C8C1",300:"#BCA89C",400:"#9A7E6E",500:"#745B4C",600:"#573F32",700:"#3D2C23",800:"#2B1D16",900:"#1D130E"},
  champagne:{50:"#FBF8F1",100:"#F6F0DF",200:"#EDDFB9",300:"#E1CB8D",400:"#D4B778",500:"#C8A96A",600:"#AB8643",700:"#826330",800:"#5F4927",900:"#40321F"},
  sage:{50:"#F7F8F5",100:"#EEF1EB",200:"#DEE5D8",300:"#CAD5C1",400:"#B7C4AD",500:"#A9B8A0",600:"#879A7E",700:"#697960",800:"#4E5947",900:"#38402E"}
};
const radii = {sm:"12px",md:"16px",lg:"20px"};

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ivory: colors.ivory,
        blush: colors.blush,
        espresso: colors.espresso,
        champagne: colors.champagne,
        sage: colors.sage,
        background: "var(--background)",
        foreground: "var(--foreground)",
        muted: "var(--muted)",
        border: "var(--border)",
        ring: "var(--ring)",
        success: "var(--success)",
        warning: "var(--warning)",
        danger: "var(--danger)"
      },
      borderRadius: radii,
      fontFamily: {
        heading: ["var(--font-cormorant)", "serif"],
        sans: ["var(--font-dm-sans)", "sans-serif"]
      },
      boxShadow: {
        soft: "0 18px 50px rgba(43,29,22,0.08)"
      }
    }
  },
  plugins: []
};
export default config;
