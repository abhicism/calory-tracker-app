from datetime import datetime

from fastapi import APIRouter, Depends, Request, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from database.session import get_db
from models.food import FoodItem, FoodLog
from models.user import User
from schemas.food import FoodLogCreate, FoodLogResponse, ParseFoodRequest, ParseFoodResponse
from services.nutrition import get_or_create_food, normalize_food_name, parse_food_text
from services.security import get_current_user
from services.summaries import recompute_daily_summary

router = APIRouter()


@router.post("/parse", response_model=ParseFoodResponse)
async def parse_food(payload: ParseFoodRequest, request: Request, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> ParseFoodResponse:
    foods = await parse_food_text(db, payload.text)
    return ParseFoodResponse(foods=foods)


@router.post("/log", response_model=FoodLogResponse, status_code=status.HTTP_201_CREATED)
def create_log(payload: FoodLogCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> FoodLogResponse:
    normalized = normalize_food_name(payload.name)
    food_item = db.scalar(select(FoodItem).where(func.lower(FoodItem.name) == normalized))
    if not food_item:
        food_item = get_or_create_food(
            db,
            normalized,
            {
                "unit": payload.unit,
                "calories": payload.calories / payload.quantity,
                "protein": payload.protein / payload.quantity,
                "carbs": payload.carbs / payload.quantity,
                "fat": payload.fat / payload.quantity,
                "source": "user",
            },
        )
    consumed_at = payload.consumed_at or datetime.utcnow()
    log = FoodLog(
        user_id=current_user.id,
        food_item_id=food_item.id,
        meal_type=payload.meal_type,
        quantity=payload.quantity,
        calories=payload.calories,
        protein=payload.protein,
        carbs=payload.carbs,
        fat=payload.fat,
        consumed_at=consumed_at,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    recompute_daily_summary(db, current_user.id, consumed_at.date())
    return FoodLogResponse(
        id=log.id,
        name=food_item.name,
        meal_type=log.meal_type,
        quantity=log.quantity,
        calories=log.calories,
        protein=log.protein,
        carbs=log.carbs,
        fat=log.fat,
        consumed_at=log.consumed_at,
    )
