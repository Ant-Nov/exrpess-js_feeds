// Libs
import express from 'express';
// import bodyParser from 'body-parser';
import serveStatic from 'serve-static';
// import { createServer } from 'node:http';
import helmet from 'helmet';

// Routes
// import { router as feedsRoutes } from './routes/feeds.ts';
// import { router as authRoutes } from './routes/auth.ts';
// import { router as userRoutes } from './routes/user.ts';

// Controllers
import { handleImage } from './controllers/upload.ts';

// Middleware
import { corsMiddleware } from './middleware/cors.ts';
import { uploadImage } from './middleware/upload-image.ts';
import { isAuth } from './middleware/is-auth.ts';

// Utils
// import { initSocket } from './utils/socket.ts';

export const app = express();
// const server = createServer(app);
// const io = initSocket(server);

// app.use(bodyParser.json());

app.use(helmet());
app.use(corsMiddleware);
app.post('/upload-image', isAuth, uploadImage, handleImage);

app.use(
  '/images',
  (req, res, next) => {
    res.setHeader('cross-origin-resource-policy', 'cross-origin');
    next();
  },
  serveStatic('images')
);

// app.use('/feeds', feedsRoutes);
// app.use('/auth', authRoutes);
// app.use('/user', userRoutes);

// app.use((err, req, res, next) => {
//   console.error(err);

//   res.status(err.statusCode || 500).json({
//     message: err.statusCode ? err.message : 'Internal Server Error'
//   });
// });

// io.on('connection', (socket) => {
//   console.log('a user connected');
// });

// const start = async() => {
//   try {
//     await connectToDatabase();

//     server.listen(port, () => console.log(`Listening on http://localhost:${port}`));
//   } catch (e) {
//     console.dir(e);
//   }
// }

export default app;
