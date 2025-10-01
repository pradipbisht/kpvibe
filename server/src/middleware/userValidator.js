import Joi from "joi";

// Signup validation
export const signupSchema = Joi.object({
  username: Joi.string().min(3).max(20).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  profileEmoji: Joi.string().default("😊"),
  emojiUrl: Joi.string().uri().optional(),
  bio: Joi.string().max(500).optional(),
  phone: Joi.string()
    .pattern(/^\+?[\d\s\-\(\)]+$/)
    .optional(),
  role: Joi.string().valid("user", "admin").default("user"),
});

// Login validation
export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// Profile update validation
export const updateProfileSchema = Joi.object({
  username: Joi.string().min(3).max(20).optional(),
  email: Joi.string().email().optional(),
  profileEmoji: Joi.string().max(10).optional(),
  emojiUrl: Joi.string().uri().optional(),
  bio: Joi.string().max(500).optional(),
  phone: Joi.string()
    .pattern(/^\+?[\d\s\-\(\)]+$/)
    .optional(),
});

// Change password validation
export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).required(),
});

// Validation middleware helper
export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }
    next();
  };
};
