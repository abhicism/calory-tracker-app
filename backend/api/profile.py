from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.session import get_db
from models.user import User
from schemas.profile import ProfileResponse, ProfileUpdate
from services.calories import calculate_daily_calories
from services.security import get_current_user

router = APIRouter()


@router.get("", response_model=ProfileResponse)
def get_profile(current_user: User = Depends(get_current_user)) -> User:
    return current_user


@router.put("", response_model=ProfileResponse)
def update_profile(
    payload: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> User:
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(current_user, key, value)
    current_user.calorie_goal = calculate_daily_calories(
        current_user.age,
        current_user.gender,
        current_user.height,
        current_user.weight,
        current_user.activity_level,
        current_user.goal,
    )
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user
