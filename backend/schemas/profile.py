from pydantic import BaseModel, EmailStr, Field


class ProfileResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    age: int | None
    gender: str | None
    height: float | None
    weight: float | None
    activity_level: str
    goal: str
    calorie_goal: int

    model_config = {"from_attributes": True}


class ProfileUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    age: int | None = Field(default=None, ge=10, le=120)
    gender: str | None = None
    height: float | None = Field(default=None, ge=80, le=260)
    weight: float | None = Field(default=None, ge=20, le=350)
    activity_level: str | None = None
    goal: str | None = None
