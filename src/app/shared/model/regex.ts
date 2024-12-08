export enum Regex {
  PHONE_NUMBER = '(?:\+27|0)\d{9}$',
  PASSWORD = '^(?=.*[a-z])(?=.*[A-Z])(?=.*d)(?=.*[@$!%*?&])[A-Za-zd@$!%*?&]{8,}$',
}

// At least 8 characters in length.
// At least one uppercase letter.
// At least one lowercase letter.
// At least one number.
// At least one special character (e.g., @, #, $, %).
