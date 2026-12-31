// Libs
import { ApolloServer } from "@apollo/server";
import { mergeResolvers, mergeTypeDefs } from '@graphql-tools/merge';

// Type defs
import { baseTypeDefs } from "../base.type-defs.ts";
import { authTypeDefs } from "../type-defs/auth.type-defs.ts";

// Resolvers
import { authResolvers } from "./auth.resolvers.ts";

// Models
import { User } from "../../models/user.ts";
import type { GraphQLContext } from "../context.ts";

describe('apollo client authResolvers', () => {
  let testServer: ApolloServer<GraphQLContext>;
  
  beforeEach(() => {
    testServer = new ApolloServer({ resolvers: authResolvers, typeDefs: mergeTypeDefs( [baseTypeDefs, authTypeDefs]) });
  })

  it('signup throws an error if a password contains less than 8 characters', async () => {
    const response = await testServer.executeOperation({
      query: `
        mutation Signup($name: String!, $email: String!, $password: String!) {
          signup(name: $name, email: $email, password: $password) {
            message
          }
        }
      `,
      variables: { name: 'asdfsadfasdf', email: 'someta@ga.com', password: 'sdf44D' },
    });

    const error = response.body.singleResult.errors?.[0];

    expect(error.message).toBe('Password should contain at least 8 characters');
    expect(error.extensions.statusCode).toBe(400);
  });
  
  it('signup create a new user and returns successfull message', async () => {
    const testUser = { name: 'asdfsadfasdf', email: 'someta@ga.com', password: 'sdf44Dssdf44r' };

    const response = await testServer.executeOperation({
      query: `
        mutation Signup($name: String!, $email: String!, $password: String!) {
          signup(name: $name, email: $email, password: $password) {
            message
          }
        }
      `,
      variables: testUser,
    });

    const user = await User.findOne({ email: testUser.email });

    expect(user).toBeTruthy();
    expect(response.body.singleResult.data.signup.message).toBe('User has been successfully created.');
  });
});