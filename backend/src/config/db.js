import mongoose from 'mongoose';

const withDefaultDbName = (uri, defaultDb = 'movieplas') => {
  try {
    const parsed = new URL(uri);
    if (!parsed.pathname || parsed.pathname === '/') {
      parsed.pathname = `/${defaultDb}`;
    }
    return parsed.toString();
  } catch {
    return uri;
  }
};

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not configured');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(withDefaultDbName(uri));
  console.log('MongoDB connected');
};
