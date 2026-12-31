// Libs
import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';

// App
import { app } from './app.ts';

// DB
import { connectToDatabase, dropDatabase } from './database/db.ts';

// Shared
import { PORT, RESET_DB_ON_START } from './shared/env.ts';

// GraphQL
import { typeDefs, resolvers } from './graphql/index.ts';
import { formatError } from './graphql/format-error.ts';
import { createContext } from './graphql/context.ts';

const port = PORT;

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
