// Libs
import express from 'express';
// import bodyParser from 'body-parser';
import serveStatic from 'serve-static';
// import { createServer } from 'node:http';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';
import helmet from 'helmet';

// Routes
// import { router as feedsRoutes } from './routes/feeds.js';
// import { router as authRoutes } from './routes/auth.js';
// import { router as userRoutes } from './routes/user.js';

// Controllers
import { handleImage } from './controllers/upload.js';

// DB
import { connectToDatabase, dropDatabase } from './database/db.js';

// Middleware
import { corsMiddleware } from './middleware/cors.js';
import { uploadImage } from './middleware/upload-image.js';
import { isAuth } from './middleware/is-auth.js';

// Utils
// import { initSocket } from './utils/socket.js';

// Shared
import { PORT, RESET_DB_ON_START } from './shared/env.js';

// GraphQL
import { typeDefs, resolvers } from './graphql/index.js';
import { formatError } from './graphql/format-error.js';
import { createContext } from './graphql/context.js';

const app = express();
// const server = createServer(app);
const port = PORT;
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

const start = async() => {
  try {
    await connectToDatabase();

    // Needed for the Render free tier: it doesn't keep uploaded files locally (the
    // filesystem is wiped on restart/redeploy), so posts would point to missing images.
    // Dropping the database on start also avoids storing lots of unneeded data.
    if (RESET_DB_ON_START) {
      await dropDatabase();
      console.log('Database has been dropped (RESET_DB_ON_START=true)');
    }

    const server = new ApolloServer({
      typeDefs,
      resolvers,
      formatError
    });

    await server.start();

    app.use(
      '/graphql',
      express.json(),
      expressMiddleware(server, {
        context: createContext,
      })
    )

    app.listen(port, () => console.log(`listening port:${port}`));
  } catch (e) {
    console.dir(e);
    process.exit(1);
  }
}

start();
