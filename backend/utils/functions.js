import slugify from "slugify";

export function generateUserSlug  (username, user_tag)  {
  return `${slugify(username, { lower: true })}-${user_tag}`;
};

export function generateEventSlug(event_name, shortId) {
  return `${slugify(event_name, { lower: true })}-${shortId}`;
}

export function validateInput({email, password, username}) {
  const errors = {};

  if (email === undefined || email === "") {
    errors.email = "Email is required.";
  } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    errors.email = "Invalid email format.";
  }

  if (password === undefined || password === "") {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }

  if ("username" in arguments[0] && (!username || username.trim() === "")) {
    errors.username = "Username is required";
  }

  return errors;
}

export function generateRandomTag() {
  return Math.floor(100000 + Math.random() * 9000).toString();
};