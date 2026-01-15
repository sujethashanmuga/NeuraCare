const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Authentication
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long']
  },
  role: {
    type: String,
    enum: ['patient', 'doctor', 'admin'],
    default: 'patient'
  },
  country: {
    type: String,
    required: [true, 'Country is required'],
    trim: true
  },
  language: {
    type: String,
    default: 'en',
    trim: true
  },
  
  // Profile Information
  profile: {
    firstName: String,
    lastName: String,
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer-not-to-say']
    },
    height: {  // in cm
      type: Number,
      min: [50, 'Height must be at least 50cm'],
      max: [300, 'Height cannot exceed 300cm']
    },
    weight: {  // in kg
      type: Number,
      min: [2, 'Weight must be at least 2kg'],
      max: [500, 'Weight cannot exceed 500kg']
    },
    bloodType: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', null],
      default: null
    },
    phoneNumber: String,
    profilePicture: String,
    timezone: String
  },
  
  // Health Data
  healthData: {
    // Medical
    allergies: [{
      name: String,
      severity: { type: String, enum: ['mild', 'moderate', 'severe'] },
      notes: String
    }],
    conditions: [{
      name: String,
      diagnosedDate: Date,
      status: { type: String, enum: ['active', 'in-remission', 'resolved'] },
      notes: String
    }],
    medications: [{
      name: String,
      dosage: String,
      frequency: String,
      startDate: Date,
      endDate: Date,
      prescribedBy: String,  // Doctor's name or ID
      notes: String
    }],
    
    // Lifestyle
    activityLevel: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'active', 'very-active'],
      default: 'moderate'
    },
    dietaryRestrictions: [String],
    
    // Emergency Contacts
    emergencyContacts: [{
      name: String,
      relationship: String,
      phone: String,
      email: String,
      isPrimary: Boolean
    }]
  },
  
  // App Settings
  settings: {
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      reminders: { type: Boolean, default: true },
      newsletter: { type: Boolean, default: true }
    },
    units: {
      weight: { type: String, enum: ['kg', 'lb'], default: 'kg' },
      height: { type: String, enum: ['cm', 'ft'], default: 'cm' },
      temperature: { type: String, enum: ['celsius', 'fahrenheit'], default: 'celsius' }
    },
    privacy: {
      shareHealthData: { type: Boolean, default: false },
      showInSearch: { type: Boolean, default: true },
      dataSharing: {
        research: { type: Boolean, default: false },
        marketing: { type: Boolean, default: false }
      }
    }
  },
  
  // Authentication & Security
  emailVerified: {
    type: Boolean,
    default: false
  },
  lastLogin: Date,
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: Date,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.password;
      delete ret.resetPasswordToken;
      delete ret.resetPasswordExpires;
      delete ret.loginAttempts;
      delete ret.lockUntil;
      return ret;
    }
  }
});

// Add indexes for frequently queried fields
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ 'profile.phoneNumber': 1 }, { unique: true, sparse: true });

// Pre-save hook to hash password
userSchema.pre('save', async function(next) {
  if (this.isModified('password') || this.isNew) {
    try {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
      next();
    } catch (err) {
      next(err);
    }
  } else {
    next();
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.profile?.firstName || ''} ${this.profile?.lastName || ''}`.trim() || this.username;
});

module.exports = mongoose.model('User', userSchema);
