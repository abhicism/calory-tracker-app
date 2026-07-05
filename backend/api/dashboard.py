from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from database.session import get_db
from models.food import DailySummary, FoodLog
from models.user import User
from schemas.food import DashboardSummary, FoodLogResponse
from services.security import get_current_user

router = APIRouter()


@router.get("", response_model=DashboardSummary)
def get_dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> DashboardSummary:
    today = date.today()
    today_totals = db.scalar(select(DailySummary).where(DailySummary.user_id == current_user.id, DailySummary.date == today))
    consumed = today_totals.total_calories if today_totals else 0

    summaries = db.scalars(
        select(DailySummary)
        .where(DailySummary.user_id == current_user.id, DailySummary.date >= today - timedelta(days=30))
        .order_by(DailySummary.date.asc())
    ).all()
    daily = [{"date": item.date.isoformat(), "calories": item.total_calories} for item in summaries[-7:]]
    weekly = _bucket(summaries, 7)
    monthly = [{"date": item.date.isoformat(), "calories": item.total_calories} for item in summaries]

    recent_logs = db.scalars(
        select(FoodLog)
        .options(joinedload(FoodLog.food_item))
        .where(FoodLog.user_id == current_user.id)
        .order_by(FoodLog.consumed_at.desc())
        .limit(8)
    ).all()
    recent_meals = [
        FoodLogResponse(
            id=log.id,
            name=log.food_item.name if log.food_item else "custom food",
            meal_type=log.meal_type,
            quantity=log.quantity,
            calories=log.calories,
            protein=log.protein,
            carbs=log.carbs,
            fat=log.fat,
            consumed_at=log.consumed_at,
        )
        for log in recent_logs
    ]
    return DashboardSummary(
        goal_calories=current_user.calorie_goal,
        consumed_calories=round(consumed, 1),
        remaining_calories=round(current_user.calorie_goal - consumed, 1),
        protein=round(today_totals.total_protein if today_totals else 0, 1),
        carbs=round(today_totals.total_carbs if today_totals else 0, 1),
        fat=round(today_totals.total_fat if today_totals else 0, 1),
        daily=daily,
        weekly=weekly,
        monthly=monthly,
        recent_meals=recent_meals,
    )


def _bucket(items: list[DailySummary], size: int) -> list[dict]:
    buckets = []
    for index in range(0, len(items), size):
        chunk = items[index : index + size]
        if chunk:
            buckets.append({"date": chunk[0].date.isoformat(), "calories": round(sum(item.total_calories for item in chunk), 1)})
    return buckets
