// Libs
import { GraphQLError } from "graphql";

// GraphQL
import type { GraphQLContext } from "../graphql/context.ts";

export const isAuthenticatedApollo = (ctx: GraphQLContext) => {
  const isAuthorized = !!ctx?.userId;

  if (!isAuthorized) {
    throw new GraphQLError('Not authenticated', { extensions: { statusCode: 401 }});
  }
}