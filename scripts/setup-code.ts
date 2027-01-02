// Prints a setup code for /admin. It works once, within a week, and lets you choose a (new) password:
//   DATA_DIR=data node scripts/setup-code.ts
// Until it's used, the old password and passkeys keep working. After that they don't.
import { newCode } from "../server/auth.ts";

console.log(newCode(process.env.DATA_DIR ?? "data"));
