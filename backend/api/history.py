from datetime import date, datetime, time

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from database.session import get_db
from models.food import FoodItem, FoodLog
from models.user import User
from schemas.food import FoodLogResponse, FoodLogUpdate, HistoryResponse
from services.security import get_current_user
from services.summaries import recompute_daily_summary

router = APIRouter()


def _to_response(log: FoodLog) -> FoodLogResponse:
    return FoodLogResponse(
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


@router.get("", response_model=HistoryResponse)
def get_history(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> HistoryResponse:
    stmt = select(FoodLog).options(joinedload(FoodLog.food_item)).where(FoodLog.user_id == current_user.id)
    if start_date:
        stmt = stmt.where(FoodLog.consumed_at >= datetime.combine(start_date, time.min))
    if end_date:
        stmt = stmt.where(FoodLog.consumed_at <= datetime.combine(end_date, time.max))
    if search:
        stmt = stmt.join(FoodItem).where(func.lower(FoodItem.name).contains(search.lower()))
    logs = db.scalars(stmt.order_by(FoodLog.consumed_at.desc()).limit(500)).all()
    return HistoryResponse(items=[_to_response(log) for log in logs])


@router.put("/{log_id}", response_model=FoodLogResponse)
def update_history_item(
    log_id: int,
    payload: FoodLogUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FoodLogResponse:
    log = db.scalar(select(FoodLog).options(joinedload(FoodLog.food_item)).where(FoodLog.id == log_id, FoodLog.user_id == current_user.id))
    if not log:
        raise HTTPException(status_code=404, detail="Food log not found")
    old_date = log.consumed_at.date()
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(log, key, value)
    db.add(log)
    db.commit()
    db.refresh(log)
    recompute_daily_summary(db, current_user.id, old_date)
    recompute_daily_summary(db, current_user.id, log.consumed_at.date())
    return _to_response(log)


@router.delete("/{log_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_history_item(log_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> None:
    log = db.scalar(select(FoodLog).where(FoodLog.id == log_id, FoodLog.user_id == current_user.id))
    if not log:
        raise HTTPException(status_code=404, detail="Food log not found")
    target_date = log.consumed_at.date()
    db.delete(log)
    db.commit()
    recompute_daily_summary(db, current_user.id, target_date)
