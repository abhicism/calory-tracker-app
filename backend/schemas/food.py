from datetime import date, datetime

from pydantic import BaseModel, Field


class ParsedFood(BaseModel):
    name: str
    quantity: float = Field(gt=0)
    unit: str
    calories: float = Field(ge=0)
    protein: float = Field(ge=0)
    carbs: float = Field(ge=0)
    fat: float = Field(ge=0)


class ParseFoodRequest(BaseModel):
    text: str = Field(min_length=2, max_length=500)


class ParseFoodResponse(BaseModel):
    foods: list[ParsedFood]


class FoodLogCreate(BaseModel):
    name: str
    meal_type: str
    quantity: float = Field(gt=0)
    unit: str = "serving"
    calories: float = Field(ge=0)
    protein: float = Field(ge=0)
    carbs: float = Field(ge=0)
    fat: float = Field(ge=0)
    consumed_at: datetime | None = None


class FoodLogUpdate(BaseModel):
    meal_type: str | None = None
    quantity: float | None = Field(default=None, gt=0)
    calories: float | None = Field(default=None, ge=0)
    protein: float | None = Field(default=None, ge=0)
    carbs: float | None = Field(default=None, ge=0)
    fat: float | None = Field(default=None, ge=0)
    consumed_at: datetime | None = None


class FoodLogResponse(BaseModel):
    id: int
    name: str
    meal_type: str
    quantity: float
    calories: float
    protein: float
    carbs: float
    fat: float
    consumed_at: datetime


class HistoryResponse(BaseModel):
    items: list[FoodLogResponse]


class DashboardSummary(BaseModel):
    goal_calories: int
    consumed_calories: float
    remaining_calories: float
    protein: float
    carbs: float
    fat: float
    daily: list[dict]
    weekly: list[dict]
    monthly: list[dict]
    recent_meals: list[FoodLogResponse]


class HistoryFilters(BaseModel):
    start_date: date | None = None
    end_date: date | None = None
    search: str | None = None
