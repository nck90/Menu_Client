import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const ADJECTIVES = ["happy", "hungry", "sleepy", "cool", "fun", "smart", "brave", "chill", "lucky", "fast"];
const FOODS = ["pizza", "sushi", "burger", "taco", "ramen", "pasta", "steak", "curry", "donut", "salad"];

export function generateRoomId() {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const food = FOODS[Math.floor(Math.random() * FOODS.length)];
  const num = Math.floor(Math.random() * 99) + 1;
  return `${adj}-${food}-${num}`;
}
