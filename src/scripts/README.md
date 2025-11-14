# Seed Script

This seed script populates the database with test data for development and testing purposes.

## What it creates:

- **5 Sample Users** with different work styles:
  1. John Doe - Detailed, Positive developer
  2. Jane Smith - Moderate detail, Sometimes frustrated
  3. Mike Johnson - Very detailed, Positive developer
  4. Sarah Williams - Moderate, Sometimes overwhelmed
  5. David Brown - Detailed, Positive with occasional frustration

## Features:

- Each user has unique standup content reflecting different work styles
- Some entries are intentionally vague to test AI vagueness detection
- Different emotional tones (positive, frustrated, overwhelmed)
- Sample AI analysis included for each standup
- Realistic blockers and work descriptions

## Usage:

```bash
# Make sure MongoDB is running and .env is configured
npm run seed
```

## Test Credentials:

All users have the same password for easy testing:
- Password: `Password123`

Users:
1. john.doe@example.com / Password@123
2. jane.smith@example.com / Password@123
3. mike.johnson@example.com / Password@123
4. sarah.williams@example.com / Password@123
5. david.brown@example.com / Password@123

The team code will be displayed after running the seed script.

## Notes:

- The script will **clear all existing data** before seeding
- Standup entries are created for the past 7 days
- Each standup includes sample AI analysis
- The team code is randomly generated and displayed in the console

