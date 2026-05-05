import './fix-dns.js';
import './env.js'; 
import express from 'express';
import mongoose from 'mongoose';
import router from './route/index.js';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', router);

app.get('/hello', (req, res) => {
  res.send('Hello');
});
console.log('MONGO_URI:', process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected');
    app.listen(3000, () => {
      console.log('Server is running on http://localhost:3000');
    });
  })
  .catch((err) => {
    console.error('Connection error:', err.message);
    process.exit(1);
  });