# Laoka

## Project Identity

- **App Name**: Laoka
- **Frontend**: `NEXT_PUBLIC_APP_NAME` in `frontend/.env` → `APP_NAME` constant exported from `src/constants/app.ts`. Import and use everywhere - never hardcode the app name in source files.
- **Backend**: `APP_NAME` in `backend/.env` → `app.name` parameter in `config/services.yaml` → injected as `$appName` into services that need it.

## Overview

Laoka is a personal daily meal planner for tracking the laoka (side dishes served alongside rice) that a couple will eat each day. Each meal plan entry supports up to 6 ingredients, making it easy to decide and record what's being prepared each day.

## Goals

1. Plan and record daily laoka (side dishes) for a couple
2. Keep ingredient lists simple and structured (up to 6 per dish)
3. Make it fast to consult and update the day's meal plan

## Core User Flow

1. User signs in
2. Views today's laoka plan on the dashboard
3. Adds or edits the day's dish with up to 6 ingredients
4. Views past days for reference

## Features

### Meal Planning

- One daily laoka entry per day
- Shared ingredient list (free-text names) managed by the couple
- Shuffle button randomly picks 1-6 ingredients from the list (default 2); can reshuffle before saving
- Save records the selection; can be updated the same day
- View past entries by date (history)

### User Experience

- Fast, minimal interface for daily use
- Mobile-friendly sidebar layout
- Language switcher (English / French) in Settings

## Scope

### In Scope

- Creating and editing daily laoka entries
- Listing ingredients (up to 6) per dish
- Viewing meal history by date

### Out of Scope

- Recipe management or cooking instructions
- Shopping list generation
- Multi-user or sharing features
- Nutritional information

## Success Criteria

1. A signed-in user can create a laoka entry for today with up to 6 ingredients
2. A signed-in user can view and edit past laoka entries
3. The app is usable on mobile

## Domain Language

- **Laoka** - a side dish served alongside rice (the main Malagasy staple); the subject of this app
- **Entry** - a daily laoka record, containing the dish name and its ingredients
- **Ingredient** - one item in a dish (up to 6 per entry)
