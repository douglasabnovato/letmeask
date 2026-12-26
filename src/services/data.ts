/* Escolhe de onde vêm as salas: Realtime Database ou, na demonstração, o navegador */
import type firebase from "firebase/compat/app";
import { database } from "./firebase";
import { demoDatabase, isDemo } from "./demo";

export function db(): firebase.database.Database {
  return isDemo() ? (demoDatabase as unknown as firebase.database.Database) : database;
}
/* Fim de data.ts */
