"use client";

export function toast({ title, description }) {
  if (typeof window !== 'undefined') {
    console.log(`[Toast] ${title}: ${description}`);
  }
}


