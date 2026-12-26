/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import logoImg from '../assets/images/foodbridge_logo_1785426316438.jpg';

interface LogoProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  size?: number;
  className?: string;
  id?: string;
}

export function FoodBridgeLogo({ size = 48, className = '', id = 'foodbridge-custom-logo', ...props }: LogoProps) {
  return (
    <img
      src={logoImg}
      alt="FoodBridge Logo"
      id={id}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`rounded-full object-cover shadow-sm transition-transform duration-300 hover:scale-105 select-none bg-white border border-emerald-500/20 ${className}`}
      referrerPolicy="no-referrer"
      {...props}
    />
  );
}
