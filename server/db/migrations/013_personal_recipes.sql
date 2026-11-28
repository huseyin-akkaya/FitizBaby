-- A private recipe definition document; saved daily ingredients remain unchanged.
ALTER TABLE user_nutrition DROP CONSTRAINT user_nutrition_key_check;
ALTER TABLE user_nutrition ADD CONSTRAINT user_nutrition_key_check CHECK (
 key IN ('profile','plan','targets','onboarding','meals','recipes','water-settings','rhythm')
 OR key ~ '^(day:|water:|target-day:)[0-9]{4}-[0-9]{2}-[0-9]{2}$'
);
