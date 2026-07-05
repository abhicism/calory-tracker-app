ACTIVITY_FACTORS = {
    "sedentary": 1.2,
    "light": 1.375,
    "moderate": 1.55,
    "active": 1.725,
    "athlete": 1.9,
}


def calculate_daily_calories(
    age: int | None,
    gender: str | None,
    height: float | None,
    weight: float | None,
    activity_level: str,
    goal: str,
) -> int:
    if not age or not height or not weight:
        return {"weight_loss": 1700, "maintenance": 2000, "weight_gain": 2400}.get(goal, 2000)

    if (gender or "").lower() == "female":
        bmr = 10 * weight + 6.25 * height - 5 * age - 161
    else:
        bmr = 10 * weight + 6.25 * height - 5 * age + 5

    calories = bmr * ACTIVITY_FACTORS.get(activity_level, 1.55)
    if goal == "weight_loss":
        calories -= 400
    elif goal == "weight_gain":
        calories += 350
    return max(1200, round(calories))
