import React from "react";

export const ChefHatIcon = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M6 10C6 10 6 4 12 4C18 4 18 10 18 10C19.1046 10 20 10.8954 20 12C20 13.1046 19.1046 14 18 14H6C4.89543 14 4 13.1046 4 12C4 10.8954 4.89543 10 6 10Z"
      fill="currentColor"
      opacity="0.8"
    />
    <path
      d="M6 14H18V20H6V14Z"
      fill="currentColor"
    />
    <circle
      cx="9"
      cy="8"
      r="1"
      fill="currentColor"
      opacity="0.6"
    />
    <circle
      cx="15"
      cy="8"
      r="1"
      fill="currentColor"
      opacity="0.6"
    />
    <circle
      cx="12"
      cy="6"
      r="1"
      fill="currentColor"
      opacity="0.6"
    />
  </svg>
);