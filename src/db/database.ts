import * as SQLite from 'expo-sqlite';

import { DEFAULT_SETTINGS, type MealPlan, type PantryItem, type ShoppingList, type UserSettings } from '@/models/types';

const DATABASE_NAME = 'weekwise.db';
const SCHEMA_VERSION = 1;

export interface PersistedAppState {
  settings: UserSettings;
  favouriteIds: string[];
  pantry: PantryItem[];
  mealPlans: MealPlan[];
  shoppingLists: ShoppingList[];
}

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(DATABASE_NAME);
  }
  return databasePromise;
}

export async function migrateDatabase(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS schema_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
      payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS favourites (
      recipe_id TEXT PRIMARY KEY NOT NULL
    );
    CREATE TABLE IF NOT EXISTS pantry_items (
      id TEXT PRIMARY KEY NOT NULL,
      payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS meal_plans (
      week_start_date TEXT PRIMARY KEY NOT NULL,
      payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS shopping_lists (
      week_start_date TEXT PRIMARY KEY NOT NULL,
      payload TEXT NOT NULL
    );
  `);

  const versionRow = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM schema_meta WHERE key = ?',
    'version',
  );
  const currentVersion = versionRow ? Number(versionRow.value) : 0;
  if (currentVersion < SCHEMA_VERSION) {
    await db.runAsync(
      'INSERT OR REPLACE INTO schema_meta (key, value) VALUES (?, ?)',
      'version',
      String(SCHEMA_VERSION),
    );
  }
}

export async function loadPersistedState(): Promise<PersistedAppState> {
  await migrateDatabase();
  const db = await getDatabase();

  const settingsRow = await db.getFirstAsync<{ payload: string }>('SELECT payload FROM settings WHERE id = 1');
  const favouriteRows = await db.getAllAsync<{ recipe_id: string }>('SELECT recipe_id FROM favourites');
  const pantryRows = await db.getAllAsync<{ payload: string }>('SELECT payload FROM pantry_items');
  const mealPlanRows = await db.getAllAsync<{ payload: string }>('SELECT payload FROM meal_plans');
  const shoppingRows = await db.getAllAsync<{ payload: string }>('SELECT payload FROM shopping_lists');

  return {
    settings: settingsRow ? { ...DEFAULT_SETTINGS, ...JSON.parse(settingsRow.payload) } : DEFAULT_SETTINGS,
    favouriteIds: favouriteRows.map((row) => row.recipe_id),
    pantry: pantryRows.map((row) => JSON.parse(row.payload) as PantryItem),
    mealPlans: mealPlanRows.map((row) => JSON.parse(row.payload) as MealPlan),
    shoppingLists: shoppingRows.map((row) => JSON.parse(row.payload) as ShoppingList),
  };
}

export async function savePersistedState(state: PersistedAppState): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync('INSERT OR REPLACE INTO settings (id, payload) VALUES (1, ?)', JSON.stringify(state.settings));

    await db.runAsync('DELETE FROM favourites');
    for (const recipeId of state.favouriteIds) {
      await db.runAsync('INSERT INTO favourites (recipe_id) VALUES (?)', recipeId);
    }

    await db.runAsync('DELETE FROM pantry_items');
    for (const item of state.pantry) {
      await db.runAsync('INSERT INTO pantry_items (id, payload) VALUES (?, ?)', item.id, JSON.stringify(item));
    }

    await db.runAsync('DELETE FROM meal_plans');
    for (const plan of state.mealPlans) {
      await db.runAsync(
        'INSERT INTO meal_plans (week_start_date, payload) VALUES (?, ?)',
        plan.weekStartDate,
        JSON.stringify(plan),
      );
    }

    await db.runAsync('DELETE FROM shopping_lists');
    for (const list of state.shoppingLists) {
      await db.runAsync(
        'INSERT INTO shopping_lists (week_start_date, payload) VALUES (?, ?)',
        list.weekStartDate,
        JSON.stringify(list),
      );
    }
  });
}

export async function resetDatabase(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync(`
    DELETE FROM settings;
    DELETE FROM favourites;
    DELETE FROM pantry_items;
    DELETE FROM meal_plans;
    DELETE FROM shopping_lists;
  `);
}
