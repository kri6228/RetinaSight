/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primaryNavy: '#163A5F',
        deepNavy: '#0F2942',
        medicalBlue: '#2878A5',
        mutedTeal: '#238B8E',
        softCyan: '#72B7C9',
        paleBlue: '#DCECF3',
        lightClinicalBlue: '#EAF3F7',
        clinicalBg: '#F4F7F8',
        warmWhite: '#FAFBFA',
        mainText: '#172A3A',
        secondaryText: '#5E7180',
        clinicalBorder: '#CEDDE3',
        success: '#4C8B72',
        warning: '#C58A3B',
        critical: '#B75454',
      },
      animation: {
        'scan': 'scan 3s linear infinite',
        'pulse-slow': 'pulse-slow 2s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
        'flow-line': 'flow-line 8s linear infinite',
      },
      keyframes: {
        scan: {
          '0%, 100%': { top: '0%', opacity: '0.3' },
          '50%': { top: '100%', opacity: '1' },
        },
        'pulse-slow': {
          '0%, 100%': { opacity: '0.4', transform: 'scale(0.95)' },
          '50%': { opacity: '1', transform: 'scale(1.05)' },
        },
        'flow-line': {
          '0%': { strokeDashoffset: '100' },
          '100%': { strokeDashoffset: '0' },
        },
      },
    },
  },
  plugins: [],
}
