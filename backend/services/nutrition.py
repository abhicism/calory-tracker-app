import json
import re
from typing import Any

import httpx
from openai import OpenAI
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from config import settings
from models.food import FoodItem
from schemas.food import ParsedFood
from services.cache import cache

LOCAL_FOODS: dict[str, dict[str, float | str]] = {
    "banana": {"unit": "piece", "calories": 105, "protein": 1.3, "carbs": 27, "fat": 0.3},
    "milk": {"unit": "glass", "calories": 150, "protein": 8, "carbs": 12, "fat": 8},
    "roti": {"unit": "piece", "calories": 120, "protein": 4, "carbs": 20, "fat": 2},
    "dal": {"unit": "bowl", "calories": 180, "protein": 10, "carbs": 28, "fat": 4},
    "paneer curry": {"unit": "bowl", "calories": 320, "protein": 18, "carbs": 12, "fat": 23},
    "chicken biryani": {"unit": "plate", "calories": 650, "protein": 32, "carbs": 78, "fat": 22},
    "rice": {"unit": "bowl", "calories": 205, "protein": 4.3, "carbs": 45, "fat": 0.4},
    "idli": {"unit": "piece", "calories": 58, "protein": 2, "carbs": 12, "fat": 0.4},
    "dosa": {"unit": "piece", "calories": 168, "protein": 4, "carbs": 29, "fat": 4},
}


def normalize_food_name(name: str) -> str:
    return re.sub(r"\s+", " ", name.lower().strip())


def _scale(food: dict[str, Any], name: str, quantity: float) -> ParsedFood:
    return ParsedFood(
        name=name,
        quantity=quantity,
        unit=str(food.get("unit", "serving")),
        calories=round(float(food["calories"]) * quantity, 1),
        protein=round(float(food["protein"]) * quantity, 1),
        carbs=round(float(food["carbs"]) * quantity, 1),
        fat=round(float(food["fat"]) * quantity, 1),
    )


def get_or_create_food(db: Session, name: str, source_values: dict[str, Any]) -> FoodItem:
    normalized = normalize_food_name(name)
    item = db.scalar(select(FoodItem).where(func.lower(FoodItem.name) == normalized))
    if item:
        return item
    item = FoodItem(
        name=normalized,
        serving_size=str(source_values.get("unit", "1 serving")),
        calories=float(source_values["calories"]),
        protein=float(source_values["protein"]),
        carbs=float(source_values["carbs"]),
        fat=float(source_values["fat"]),
        source=str(source_values.get("source", "local")),
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


async def nutritionix_lookup(name: str, quantity: float) -> ParsedFood | None:
    if not settings.nutritionix_app_id or not settings.nutritionix_api_key:
        return None
    headers = {
        "x-app-id": settings.nutritionix_app_id,
        "x-app-key": settings.nutritionix_api_key,
        "Content-Type": "application/json",
    }
    async with httpx.AsyncClient(timeout=2.5) as client:
        response = await client.post(
            "https://trackapi.nutritionix.com/v2/natural/nutrients",
            headers=headers,
            json={"query": f"{quantity} {name}"},
        )
        response.raise_for_status()
        foods = response.json().get("foods", [])
    if not foods:
        return None
    food = foods[0]
    return ParsedFood(
        name=normalize_food_name(food["food_name"]),
        quantity=quantity,
        unit=food.get("serving_unit", "serving"),
        calories=round(float(food.get("nf_calories", 0)), 1),
        protein=round(float(food.get("nf_protein", 0)), 1),
        carbs=round(float(food.get("nf_total_carbohydrate", 0)), 1),
        fat=round(float(food.get("nf_total_fat", 0)), 1),
    )


async def parse_food_text(db: Session, text: str) -> list[ParsedFood]:
    cache_key = f"parse:{normalize_food_name(text)}"
    cached = cache.get_json(cache_key)
    if cached:
        return [ParsedFood(**item) for item in cached]

    parsed_names = await _parse_with_openai(text) or _parse_locally(text)
    results: list[ParsedFood] = []
    for item in parsed_names:
        name = normalize_food_name(item["name"])
        quantity = float(item.get("quantity", 1) or 1)
        local = db.scalar(select(FoodItem).where(func.lower(FoodItem.name) == name))
        if local:
            results.append(
                _scale(
                    {
                        "unit": local.serving_size,
                        "calories": local.calories,
                        "protein": local.protein,
                        "carbs": local.carbs,
                        "fat": local.fat,
                    },
                    local.name,
                    quantity,
                )
            )
            continue
        if name in LOCAL_FOODS:
            get_or_create_food(db, name, {**LOCAL_FOODS[name], "source": "seed"})
            results.append(_scale(LOCAL_FOODS[name], name, quantity))
            continue
        nutrition = await nutritionix_lookup(name, quantity)
        if nutrition:
            get_or_create_food(
                db,
                nutrition.name,
                {
                    "unit": nutrition.unit,
                    "calories": nutrition.calories / max(quantity, 1),
                    "protein": nutrition.protein / max(quantity, 1),
                    "carbs": nutrition.carbs / max(quantity, 1),
                    "fat": nutrition.fat / max(quantity, 1),
                    "source": "nutritionix",
                },
            )
            results.append(nutrition)
        else:
            fallback = {"unit": item.get("unit", "serving"), "calories": 180, "protein": 6, "carbs": 24, "fat": 6}
            results.append(_scale(fallback, name, quantity))

    cache.set_json(cache_key, [food.model_dump() for food in results], ttl_seconds=60 * 60 * 12)
    return results


async def _parse_with_openai(text: str) -> list[dict[str, Any]] | None:
    if not settings.openai_api_key:
        return None
    client = OpenAI(api_key=settings.openai_api_key)
    try:
        response = client.responses.create(
            model=settings.openai_model,
            input=[
                {
                    "role": "system",
                    "content": "Extract foods from meal text. Return only food name, quantity, and unit. Preserve Indian food names.",
                },
                {"role": "user", "content": text},
            ],
            text={
                "format": {
                    "type": "json_schema",
                    "name": "foods",
                    "schema": {
                        "type": "object",
                        "properties": {
                            "foods": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "name": {"type": "string"},
                                        "quantity": {"type": "number"},
                                        "unit": {"type": "string"},
                                    },
                                    "required": ["name", "quantity", "unit"],
                                    "additionalProperties": False,
                                },
                            }
                        },
                        "required": ["foods"],
                        "additionalProperties": False,
                    },
                }
            },
        )
        data = json.loads(response.output_text)
        return data.get("foods", [])
    except Exception:
        return None


def _parse_locally(text: str) -> list[dict[str, Any]]:
    normalized = normalize_food_name(text).replace(",", " and ")
    parts = [part.strip() for part in re.split(r"\band\b|&|\+", normalized) if part.strip()]
    foods: list[dict[str, Any]] = []
    for part in parts:
        match = re.match(r"(?:(\d+(?:\.\d+)?)\s+)?(?:(glass|plate|bowl|piece|cup|serving)s?\s+)?(.+)", part)
        if not match:
            continue
        quantity = float(match.group(1) or 1)
        unit = match.group(2) or "serving"
        name = re.sub(r"^(of\s+)", "", match.group(3)).strip()
        if name.endswith("s") and name[:-1] in LOCAL_FOODS:
            name = name[:-1]
        foods.append({"name": name, "quantity": quantity, "unit": unit})
    return foods or [{"name": normalized, "quantity": 1, "unit": "serving"}]
