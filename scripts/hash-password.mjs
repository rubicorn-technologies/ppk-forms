import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password) {
  console.error('Usage: node scripts/hash-password.mjs "your-strong-password"');
  process.exit(1);
}
const hash = await bcrypt.hash(password, 12);

// Next.js expands $VAR references in .env files, which would corrupt a bcrypt hash.
// Print the hash with every $ escaped so it can be pasted into .env.local as-is.
const escaped = hash.replace(/\$/g, "\\$");
console.log("Paste this line into .env.local (the \\$ escapes are required):\n");
console.log("ADMIN_PASSWORD_HASH=" + escaped);
