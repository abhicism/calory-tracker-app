from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from models.food import DailySummary, FoodLog


def recompute_daily_summary(db: Session, user_id: int, target_date: date) -> DailySummary:
    totals = db.execute(
        select(
            func.coalesce(func.sum(FoodLog.calories), 0),
            func.coalesce(func.sum(FoodLog.protein), 0),
            func.coalesce(func.sum(FoodLog.carbs), 0),
            func.coalesce(func.sum(FoodLog.fat), 0),
        ).where(FoodLog.user_id == user_id, func.date(FoodLog.consumed_at) == target_date)
    ).one()
    summary = db.scalar(select(DailySummary).where(DailySummary.user_id == user_id, DailySummary.date == target_date))
    if not summary:
        summary = DailySummary(user_id=user_id, date=target_date)
        db.add(summary)
    summary.total_calories = round(float(totals[0]), 1)
    summary.total_protein = round(float(totals[1]), 1)
    summary.total_carbs = round(float(totals[2]), 1)
    summary.total_fat = round(float(totals[3]), 1)
    db.commit()
    db.refresh(summary)
    return summary
