const userSchema = new mongoose.Schema({
  username: String,
  password: String,
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' }
});