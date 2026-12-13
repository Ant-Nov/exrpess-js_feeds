// Libs
import { GraphQLError } from "graphql";

export const isAuthenticatedApollo = (ctx) => {
  const isAuthorized = !!ctx?.userId;

  if (!isAuthorized) {
    throw new GraphQLError('Not authenticated', { extensions: { statusCode: 401 }});
  }
}