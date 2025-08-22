import slugify from "slugify";

export function generateUserSlug  (username, user_tag)  {
  return `${slugify(username, { lower: true })}-${user_tag}`;
};

