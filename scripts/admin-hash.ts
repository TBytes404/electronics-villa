import { hashPassword } from "@/lib/commerce/auth/password";

const password = process.argv[2];
if (!password) {
  console.error('Usage: npm run admin:hash -- "your-password"');
  process.exit(1);
}
if (password.length < 8) {
  console.error("Choose a password with at least 8 characters.");
  process.exit(1);
}
console.log(hashPassword(password));
