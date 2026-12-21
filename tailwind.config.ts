import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: { ink:"#292638", muted:"#777386", coral:"#ff7185", peach:"#fff0e9", lilac:"#eeeaff", butter:"#fff5d9", mint:"#e5f5ec" },
    boxShadow: { soft:"0 18px 60px rgba(54,42,76,.09)" },
    fontFamily: { sans:["Arial","Helvetica","sans-serif"] }
  }}, plugins:[]
};
export default config;