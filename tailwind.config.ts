import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
            },
            colors: {
                brand: {
                    50: "#f0f4ff",
                    100: "#e0eaff",
                    500: "#4f6ef7",
                    600: "#3a56e4",
                    700: "#2d45c9",
                    900: "#1a2a82",
                },
            },
        },
    },
    plugins: [],
};

export default config;
