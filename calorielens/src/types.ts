export interface NutritionalInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface NutritionTargets extends NutritionalInfo {}

export interface FoodLog extends NutritionalInfo {
  id: string;
  timestamp: number;
  name: string;
  imageUrl?: string;
  note?: string;
}

export interface DailySummary extends NutritionalInfo {
  logs: FoodLog[];
}

export interface UserProfile {
  id: string;
  email: string;
  password: string;
  name: string;
  age?: number;
  heightCm?: number;
  weightKg?: number;
  targets: NutritionTargets;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  age?: number;
  heightCm?: number;
  weightKg?: number;
  targets: NutritionTargets;
}
