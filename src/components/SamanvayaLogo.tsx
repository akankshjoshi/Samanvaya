import React from 'react';

/**
 * SamanvayaLogo
 * -------------
 * The official Samanvaya brand mark: a human profile woven from leaves (left,
 * forest green) meeting an elephant profile (right, amber), ringed by a circle
 * with Wi-Fi waves below — "harmony between humans and wildlife", connected.
 *
 * Single source of truth. Used on the landing page, the auth screens and the
 * in-app header so branding stays identical everywhere.
 */
export const SamanvayaLogo: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Background Circle */}
    <circle cx="50" cy="50" r="48" fill="#FAF6EE" stroke="#2E5A44" strokeWidth="2.5" />

    {/* Left Side: Green Leaves & Human Face Profile */}
    <path
      d="M 50,15
         C 42,15 36,20 34,26
         C 33,29 33.5,31 31,33
         C 29.5,34.2 28.5,34.5 28.5,37
         C 28.5,39 29.5,39.5 30,41
         C 30.5,42.5 29.5,44 29.5,46
         C 29.5,48.5 32,49 33,52
         C 34,55 33,58 35,62
         C 37,66 41,70 45,72
         C 48,73.5 50,75 50,78
         C 50,72 45,68 44,61
         C 43,54 46,50 43,43
         C 40,36 43,30 45,24
         C 47,18 50,15 50,15 Z"
      fill="#2E5A44"
    />

    {/* Leaf overlay outlines/leaves on left edge */}
    <path d="M 28,24 C 20,28 18,38 22,46 C 24,42 27,38 27,33 C 27,28 28,24 28,24 Z" fill="#4C8C67" />
    <path d="M 20,44 C 14,50 16,62 23,68 C 23,62 25,56 23,50 C 21,44 20,44 20,44 Z" fill="#6EA685" />
    <path d="M 28,66 C 24,72 26,82 32,86 C 31,80 32,74 31,69 C 30,64 28,66 28,66 Z" fill="#2E5A44" opacity="0.9" />

    {/* Right Side: Yellow/Orange Elephant Profile */}
    <path
      d="M 50,15
         C 58,15 70,18 78,25
         C 84,31 86,40 86,48
         C 86,52 83,56 80,56
         C 77,56 74,53 72,50
         C 70,47 67,45 64,48
         C 62,50 61,54 62,58
         C 63,62 66,65 70,65
         C 73,65 76,62 78,63
         C 79,64 78,66 75,68
         C 70,72 63,74 57,69
         C 54,66 52,67 52,70
         C 52,73 56,77 62,77
         C 68,77 76,73 79,67
         C 82,61 84,55 83,48
         C 81,38 72,25 50,15 Z"
      fill="#E69522"
    />

    {/* Elephant Tusk (White) */}
    <path d="M 72,50 C 74,51 76,50 78,48 C 76,46 73,46 72,50 Z" fill="#FAF6EE" />

    {/* Wi-Fi Waves at Center Bottom */}
    <path d="M 42,78 A 12,12 0 0,1 58,78" stroke="#1E3F2F" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 45,83 A 7,7 0 0,1 55,83" stroke="#1E3F2F" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="50" cy="88" r="2.5" fill="#1E3F2F" />
  </svg>
);

export default SamanvayaLogo;
