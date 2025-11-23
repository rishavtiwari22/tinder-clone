import Joi from 'joi';

// Registration validation
export const validateRegistration = (data) => {
  const schema = Joi.object({
    name: Joi.string()
      .trim()
      .min(2)
      .max(50)
      .required()
      .messages({
        'string.empty': 'Name is required',
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name cannot be more than 50 characters long'
      }),
    
    email: Joi.string()
      .email()
      .lowercase()
      .required()
      .messages({
        'string.empty': 'Email is required',
        'string.email': 'Please enter a valid email address'
      }),
    
    password: Joi.string()
      .min(6)
      .required()
      .messages({
        'string.empty': 'Password is required',
        'string.min': 'Password must be at least 6 characters long'
      }),
    
    dateOfBirth: Joi.date()
      .max('now')
      .required()
      .messages({
        'date.base': 'Please enter a valid date of birth',
        'date.max': 'Date of birth cannot be in the future',
        'any.required': 'Date of birth is required'
      }),
    
    gender: Joi.string()
      .valid('male', 'female', 'non-binary', 'other')
      .required()
      .messages({
        'any.only': 'Gender must be male, female, non-binary, or other',
        'any.required': 'Gender is required'
      }),
    
    interestedIn: Joi.string()
      .valid('male', 'female', 'everyone')
      .required()
      .messages({
        'any.only': 'Interest must be male, female, or everyone',
        'any.required': 'Interest preference is required'
      }),
    
    location: Joi.string()
      .trim()
      .min(2)
      .max(100)
      .required()
      .messages({
        'string.empty': 'Location is required',
        'string.min': 'Location must be at least 2 characters long',
        'string.max': 'Location cannot be more than 100 characters long'
      })
  });

  return schema.validate(data);
};

// Login validation
export const validateLogin = (data) => {
  const schema = Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.empty': 'Email is required',
        'string.email': 'Please enter a valid email address'
      }),
    
    password: Joi.string()
      .required()
      .messages({
        'string.empty': 'Password is required'
      })
  });

  return schema.validate(data);
};

// Profile update validation
export const validateProfileUpdate = (data) => {
  const schema = Joi.object({
    name: Joi.string()
      .trim()
      .min(2)
      .max(50)
      .optional()
      .messages({
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name cannot be more than 50 characters long'
      }),
    
    bio: Joi.string()
      .trim()
      .max(500)
      .optional()
      .messages({
        'string.max': 'Bio cannot be more than 500 characters long'
      }),
    
    location: Joi.string()
      .trim()
      .min(2)
      .max(100)
      .optional()
      .messages({
        'string.min': 'Location must be at least 2 characters long',
        'string.max': 'Location cannot be more than 100 characters long'
      }),
    
    interests: Joi.array()
      .items(Joi.string().trim().min(1).max(50))
      .max(10)
      .optional()
      .messages({
        'array.max': 'Maximum 10 interests allowed'
      }),
    
    interestedIn: Joi.array()
      .items(Joi.string().valid('male', 'female', 'other'))
      .optional()
  });

  return schema.validate(data);
};
