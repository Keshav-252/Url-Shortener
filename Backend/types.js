import zod from "zod";

export const userSchema = zod.object({
  username: zod.string().min(2).max(100),
  email: zod.string().email(),
  password: zod.string().min(6).max(100),
});

export const urlSchema=zod.object({
    url: zod.string().url().max(2048)
})