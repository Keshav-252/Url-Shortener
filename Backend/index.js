import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import userRoutes from './routes/user.js';
import urlRoutes from './routes/url.js';
import staticRoutes from './routes/staticrouter.js';
import { restrictToLoggedInUseronly } from './middlewares/auth.js';
import cookieParser from 'cookie-parser';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(cookieParser());
app.use(express.json());

app.use("/api/user", userRoutes);
app.use("/api/url",restrictToLoggedInUseronly, urlRoutes);
app.use("/",restrictToLoggedInUseronly, staticRoutes);

mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log('MongoDB connected');
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})
.catch((err) => console.error('MongoDB connection error:', err));
/*
Yes — it's recommended to call app.listen after mongoose.connect resolves so your server doesn't accept requests before the database is ready.
*/

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

/*
does try catch will catch all err and pass them to global err ?

Short answer:
👉 No. try-catch does NOT automatically pass errors to the global error handler.
👉 You must manually pass it using next(err).

Example
❌ This will NOT go to global error handler
try {
   await URL.create({...});
} catch (err) {
   console.log(err); // handled locally only
}

Here:

Error is caught
But global error handler never runs
✅ Correct way (pass to global handler)
try {
   await URL.create({...});
} catch (err) {
   next(err);   // send to global error handler
}

Now:

try-catch catches error
next(err) sends to global handler
Global Error Handler
app.use((err, req, res, next) => {
   res.status(500).json({
      message: err.message
   });
});
Important

Also, try-catch only catches:

synchronous errors
awaited async errors

It does NOT catch:

un-awaited promises
setTimeout errors
Final Answer

👉 try-catch catches errors locally
👉 It does NOT automatically send them to global handler
👉 You must call next(err) manually
*/