export type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snacks";

export type ParsedFood = {
  name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type FoodLog = {
  id: number;
  name: string;
  meal_type: string;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  consumed_at: string;
};

export type Profile = {
  id: number;
  name: string;
  email: string;
  age: number | null;
  gender: string | null;
  height: number | null;
  weight: number | null;
  activity_level: string;
  goal: string;
  calorie_goal: number;
};

export type Dashboard = {
  goal_calories: number;
  consumed_calories: number;
  remaining_calories: number;
  protein: number;
  carbs: number;
  fat: number;
  daily: Array<{ date: string; calories: number }>;
  weekly: Array<{ date: string; calories: number }>;
  monthly: Array<{ date: string; calories: number }>;
  recent_meals: FoodLog[];
};
