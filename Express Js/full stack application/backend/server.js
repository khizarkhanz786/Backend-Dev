import express from 'express';
import dotenv from 'dotenv';
import connectdb from './config/db.js';
import router from './routes/productRoutes.js';
import productRoutes from "./routes/productRoutes.js";
import cors from "cors";


dotenv.config();
connectdb()

const app = express();
app.use(cors());
app.use(express.json());


const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Hello, World!'
  });
});
app.use("/api/products", productRoutes);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
